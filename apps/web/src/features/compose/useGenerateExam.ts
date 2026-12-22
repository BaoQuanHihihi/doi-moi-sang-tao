/** Một lượt soạn đề qua SSE (F03): tiến độ, câu đã xong, dừng, thử lại. */
import {
  type DoneEvent,
  type GeneratedQuestion,
  type GenerateExamRequestInput,
  mixTotal,
} from '@dvs/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import type { ApiError } from '@/lib/errors'
import { refreshRecords } from '@/lib/queries'
import { readSSE } from '@/lib/sse'

const GENERATE_URL = '/api/exams/generate'

export interface GenerationProgress {
  done: number
  total: number
  /** Câu đã nhận, theo thứ tự trong đề. */
  questions: readonly GeneratedQuestion[]
}

/**
 * Bọc trong `useMutation` để lỗi 401 giữa chừng được xử lý chung (về trang đăng nhập).
 * Rời trang thì hủy lượt soạn: máy chủ dừng gọi AI và không lưu đề.
 */
export function useGenerateExam() {
  const queryClient = useQueryClient()
  const [progress, setProgress] = useState<GenerationProgress>({ done: 0, total: 0, questions: [] })
  const running = useRef<AbortController | null>(null)

  const generate = useMutation({
    mutationFn: async (body: GenerateExamRequestInput): Promise<DoneEvent | null> => {
      const abort = new AbortController()
      running.current = abort
      setProgress({ done: 0, total: mixTotal(body.mix), questions: [] })
      const outcome: { done: DoneEvent | null; error: ApiError | null } = {
        done: null,
        error: null,
      }
      try {
        await readSSE(GENERATE_URL, body, {
          signal: abort.signal,
          onProgress: ({ done, total }) => setProgress((state) => ({ ...state, done, total })),
          onQuestion: ({ question }) =>
            setProgress((state) => ({ ...state, questions: [...state.questions, question] })),
          onDone: (event) => {
            outcome.done = event
          },
          onError: (error) => {
            outcome.error = error
          },
        })
      } finally {
        if (running.current === abort) running.current = null
      }
      if (outcome.error) throw outcome.error
      return outcome.done
    },
    // Kể cả khi lỗi hoặc dừng: máy chủ có thể đã kịp lưu đề trước lúc mất kết nối.
    onSettled: () => void refreshRecords(queryClient),
  })

  useEffect(() => () => running.current?.abort(), [])

  return {
    progress,
    start: (body: GenerateExamRequestInput) => generate.mutate(body),
    /** Chạy lại đúng yêu cầu vừa rồi. */
    retry: () => {
      if (generate.variables) generate.mutate(generate.variables)
    },
    /** Dừng (nếu đang chạy) và quay về biểu mẫu. */
    leave: () => {
      running.current?.abort()
      generate.reset()
    },
    isActive: !generate.isIdle,
    /** Đọc trực tiếp, không chờ lần vẽ kế tiếp, vì được hỏi ngay lúc chuyển trang. */
    isRunning: () => running.current !== null,
    error: generate.error,
    result: generate.data ?? null,
  }
}
