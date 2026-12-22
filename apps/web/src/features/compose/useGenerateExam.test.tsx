// @vitest-environment jsdom
import type { GenerateExamRequestInput } from '@dvs/shared'
import { onlineManager, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { studentsQuery } from '@/lib/queries'
import { createQueryClient } from '@/lib/queryClient'
import { useGenerateExam } from './useGenerateExam'

const encoder = new TextEncoder()
const frame = (event: object) => encoder.encode(`data: ${JSON.stringify(event)}\n\n`)

const REQUEST: GenerateExamRequestInput = {
  studentId: 'hs-1',
  kind: 'practice',
  gradeOfContent: 6,
  skillIds: ['g6.luy-thua.nhan'],
  mix: { mcq: { easy: 2, medium: 1, hard: 0 }, essay: { easy: 0, medium: 0, hard: 0 } },
}

/** Máy chủ giả: mỗi lần gọi mở một luồng mới, phát sự kiện khi bài test yêu cầu. */
function fakeServer() {
  const streams: ReadableStreamDefaultController<Uint8Array>[] = []
  const signals: (AbortSignal | null | undefined)[] = []
  const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
    signals.push(init.signal)
    return new Response(
      new ReadableStream<Uint8Array>({
        start(controller) {
          streams.push(controller)
          init.signal?.addEventListener('abort', () => controller.error(init.signal?.reason))
        },
      }),
    )
  })
  vi.stubGlobal('fetch', fetchMock)
  return {
    fetchMock,
    signals,
    send: (event: object) => act(async () => streams.at(-1)?.enqueue(frame(event))),
  }
}

function setup() {
  const queryClient = createQueryClient(() => undefined)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(() => useGenerateExam(), { wrapper }) }
}

afterEach(() => {
  onlineManager.setOnline(true)
  cleanup()
  vi.unstubAllGlobals()
})

test('đếm tiến độ, xong thì trả mã đề và làm mới danh sách học sinh', async () => {
  const server = fakeServer()
  const { result, queryClient } = setup()
  queryClient.setQueryData(studentsQuery.queryKey, [])
  act(() => result.current.start(REQUEST))
  await waitFor(() => expect(server.fetchMock).toHaveBeenCalledOnce())
  expect(result.current.progress).toEqual({ done: 0, total: 3, questions: [] })

  await server.send({ type: 'progress', done: 2, total: 3 })
  await waitFor(() => expect(result.current.progress.done).toBe(2))
  expect(result.current.isRunning()).toBe(true)

  await server.send({ type: 'done', examId: 'de-1' })
  await waitFor(() => expect(result.current.result?.examId).toBe('de-1'))
  expect(result.current.isRunning()).toBe(false)
  expect(queryClient.getQueryState(studentsQuery.queryKey)?.isInvalidated).toBe(true)
})

test('lỗi từ máy chủ hiện ra; thử lại gửi đúng yêu cầu cũ và đếm lại từ đầu', async () => {
  const server = fakeServer()
  const { result } = setup()
  act(() => result.current.start(REQUEST))
  await waitFor(() => expect(server.fetchMock).toHaveBeenCalledOnce())
  await server.send({ type: 'progress', done: 1, total: 3 })
  await server.send({ type: 'error', code: 'rate_limited', message: 'Hết lượt.' })
  await waitFor(() => expect(result.current.error?.message).toBe('Hết lượt.'))

  act(() => result.current.retry())
  await waitFor(() => expect(server.fetchMock).toHaveBeenCalledTimes(2))
  expect(result.current.error).toBeNull()
  expect(result.current.progress.done).toBe(0)
  expect(server.fetchMock.mock.calls[1]?.[1].body).toBe(JSON.stringify(REQUEST))
})

test('Dừng thì hủy lượt gọi, về biểu mẫu và không báo lỗi', async () => {
  const server = fakeServer()
  const { result } = setup()
  act(() => result.current.start(REQUEST))
  await waitFor(() => expect(server.fetchMock).toHaveBeenCalledOnce())
  await act(async () => result.current.leave())
  expect(server.signals[0]?.aborted).toBe(true)
  await waitFor(() => expect(result.current.isActive).toBe(false))
  expect(result.current.error).toBeNull()
  expect(result.current.isRunning()).toBe(false)
})

test('rời trang giữa chừng thì hủy lượt gọi', async () => {
  const server = fakeServer()
  const { result, unmount } = setup()
  act(() => result.current.start(REQUEST))
  await waitFor(() => expect(server.fetchMock).toHaveBeenCalledOnce())
  unmount()
  expect(server.signals[0]?.aborted).toBe(true)
})

test('mất mạng thì báo lỗi ngay, không treo rồi tự soạn khi có mạng lại', async () => {
  const fetchMock = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')))
  vi.stubGlobal('fetch', fetchMock)
  onlineManager.setOnline(false)
  const { result } = setup()
  act(() => result.current.start(REQUEST))
  await waitFor(() => expect(result.current.error).not.toBeNull())
  await act(async () => result.current.leave())
  await act(async () => onlineManager.setOnline(true))
  expect(fetchMock).toHaveBeenCalledOnce()
})
