// @vitest-environment jsdom
import type { GradingRequest } from '@dvs/shared'
import { QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { afterEach, expect, test, vi } from 'vitest'
import { createQueryClient } from '@/lib/queryClient'
import { isGradingOutdated, useSaveGrading } from './useSaveGrading'

const RESULTS = [{ questionId: '1', status: 'correct' as const }]
const REQUEST: GradingRequest = { fit: 'ok', durationSec: 5, source: 'manual', results: RESULTS }

function setup() {
  const queryClient = createQueryClient(() => undefined)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(() => useSaveGrading('de-1'), { wrapper })
}

const stub = (status: number, body: object) =>
  vi.stubGlobal('fetch', async () => Response.json(body, { status }))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('phân tích hỏng thì vẫn báo đã lưu và vẫn mở kết quả', async () => {
  stub(200, {
    results: RESULTS,
    analysis: null,
    analysisError: { code: 'rate_limited', message: 'AI đang bận.' },
  })
  const onWarning = vi.spyOn(toast, 'warning')
  const openResults = vi.fn()
  const { result } = setup()
  act(() => result.current.mutate(REQUEST, { onSuccess: openResults }))
  await waitFor(() => expect(openResults).toHaveBeenCalledOnce())
  expect(onWarning).toHaveBeenCalledWith(expect.stringContaining('AI đang bận.'))
})

test('đã rời trang chấm thì lưu xong không kéo gia sư quay lại', async () => {
  let answer = (_response: Response): void => undefined
  vi.stubGlobal(
    'fetch',
    () =>
      new Promise<Response>((resolve) => {
        answer = resolve
      }),
  )
  const onSuccess = vi.spyOn(toast, 'success')
  const openResults = vi.fn()
  const { result, unmount } = setup()
  act(() => result.current.mutate(REQUEST, { onSuccess: openResults }))
  await waitFor(() => expect(result.current.isPending).toBe(true))
  unmount()
  answer(Response.json({ results: RESULTS, analysis: null, analysisError: null }))
  await waitFor(() => expect(onSuccess).toHaveBeenCalledWith('Đã lưu kết quả chấm'))
  expect(openResults).not.toHaveBeenCalled()
})

test('đề vừa được chấm lại ở nơi khác thì nhận ra để mở kết quả mới', async () => {
  stub(409, { error: { code: 'grading_changed', message: 'Đề vừa được chấm lại.' } })
  const onError = vi.fn()
  const { result } = setup()
  act(() => result.current.mutate(REQUEST, { onError: (error) => onError(error) }))
  await waitFor(() => expect(onError).toHaveBeenCalledOnce())
  expect(isGradingOutdated(onError.mock.calls[0]?.[0])).toBe(true)
})
