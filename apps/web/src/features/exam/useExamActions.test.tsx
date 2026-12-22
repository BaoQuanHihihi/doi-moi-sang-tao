// @vitest-environment jsdom
import type { ExamDetail } from '@dvs/shared'
import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { afterEach, expect, test, vi } from 'vitest'
import { examQuery } from '@/lib/queries'
import { createQueryClient } from '@/lib/queryClient'
import { reorder, toQuestionEdit } from './questionList'
import { examDetail, mcq } from './testing'
import { useSaveQuestions, useVerifyExam } from './useExamActions'

const DETAIL = examDetail([mcq('1'), mcq('2'), mcq('3')])
const { queryKey } = examQuery('de-1')

function setup<T>(hook: () => T, detail: ExamDetail = DETAIL) {
  const queryClient = createQueryClient(() => undefined)
  queryClient.setQueryData(queryKey, detail)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const order = () => queryClient.getQueryData(queryKey)?.exam.questions.map(({ id }) => id)
  return { order, ...renderHook(hook, { wrapper }) }
}

const respond = (status: number, body: object) => Response.json(body, { status })

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('kéo thả hiện thứ tự mới ngay, lưu hỏng thì trả về thứ tự cũ', async () => {
  let answer = (_response: Response): void => undefined
  vi.stubGlobal(
    'fetch',
    () =>
      new Promise<Response>((resolve) => {
        answer = resolve
      }),
  )
  const onError = vi.spyOn(toast, 'error')
  const { result, order } = setup(() => useSaveQuestions('de-1'))
  const optimistic = reorder(DETAIL.exam.questions, ['2', '1', '3'])
  act(() => result.current.mutate({ edits: optimistic.map(toQuestionEdit), optimistic }))
  await waitFor(() => expect(order()).toEqual(['2', '1', '3']))

  answer(respond(500, { error: { code: 'internal', message: 'Máy chủ lỗi.' } }))
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(order()).toEqual(['1', '2', '3'])
  expect(onError).toHaveBeenCalledOnce()
})

test('câu sửa trong lúc AI đang giải thì không báo là mọi đáp án đều khớp', async () => {
  const items = ['1', '2', '3'].map((questionId) => ({
    questionId,
    status: 'match',
    aiAnswer: 'B',
    work: null,
  }))
  const edited = examDetail([
    mcq('1', { verifyStatus: 'match' }),
    mcq('2'),
    mcq('3', { verifyStatus: 'match' }),
  ])
  vi.stubGlobal('fetch', async (url: string) =>
    String(url).endsWith('/verify')
      ? respond(200, { skipped: false, items })
      : respond(200, edited),
  )
  const onSuccess = vi.spyOn(toast, 'success')
  const onWarning = vi.spyOn(toast, 'warning')
  const { result } = setup(() => {
    // Trang đề luôn đang mở truy vấn này, nên làm mới là tải lại ngay.
    useQuery(examQuery('de-1'))
    return useVerifyExam('de-1')
  })
  act(() => result.current.mutate())
  await waitFor(() => expect(onWarning).toHaveBeenCalledOnce())
  expect(onWarning.mock.calls[0]?.[0]).toContain('1 câu vừa đổi nội dung')
  expect(onSuccess).not.toHaveBeenCalled()
})
