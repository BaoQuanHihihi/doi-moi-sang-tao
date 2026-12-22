/** Sửa câu, kiểm tra chéo, vẽ hình (F05, F06), kèm cập nhật cache và thông báo. */
import {
  type ExamDetail,
  FigureResultSchema,
  type Question,
  type QuestionEdit,
  QuestionsSavedSchema,
  VerifyResultSchema,
} from '@dvs/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { client, request } from '@/lib/api'
import { messageOf } from '@/lib/errors'
import { examQuery, refreshRecords } from '@/lib/queries'

const showError = (error: Error) => toast.error(messageOf(error))

const replaceQuestions = (detail: ExamDetail, questions: Question[]): ExamDetail => ({
  ...detail,
  exam: { ...detail.exam, questions },
})

interface SaveQuestions {
  edits: QuestionEdit[]
  /** Hiện ngay thứ tự mới trong lúc chờ máy chủ (kéo thả); lưu hỏng thì trả về như cũ. */
  optimistic?: Question[]
}

/** Thay toàn bộ câu của đề. */
export function useSaveQuestions(examId: string) {
  const queryClient = useQueryClient()
  const { queryKey } = examQuery(examId)
  return useMutation({
    // Hai lần lưu nối nhau, để lần sau không bị lần trước ghi đè.
    scope: { id: `cau-hoi-${examId}` },
    mutationFn: ({ edits }: SaveQuestions) =>
      request(
        client.exams[':id'].questions.$put({ param: { id: examId }, json: { questions: edits } }),
        QuestionsSavedSchema,
      ),
    onMutate: ({ optimistic }) => {
      const previous = queryClient.getQueryData(queryKey)
      if (!optimistic || !previous) return undefined
      void queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, replaceQuestions(previous, optimistic))
      return { previous }
    },
    onError: (error, _input, context) => {
      if (context) queryClient.setQueryData(queryKey, context.previous)
      showError(error)
    },
    onSuccess: ({ regradeNeeded: _, ...detail }) => {
      queryClient.setQueryData(queryKey, detail)
      void refreshRecords(queryClient)
    },
  })
}

/** AI giải lại cả đề rồi so đáp án. `data.items[].work` là cách giải của AI, chỉ có ngay sau khi chạy. */
export function useVerifyExam(examId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () =>
      request(client.exams[':id'].verify.$post({ param: { id: examId } }), VerifyResultSchema),
    onSuccess: async ({ skipped, items }) => {
      await queryClient.invalidateQueries({ queryKey: examQuery(examId).queryKey })
      void refreshRecords(queryClient)
      const mismatches = items.filter((item) => item.status === 'mismatch').length
      // Câu được sửa trong lúc AI đang giải thì kết quả vừa nhận là của nội dung cũ.
      const questions = queryClient.getQueryData(examQuery(examId).queryKey)?.exam.questions ?? []
      const unchecked = questions.filter(
        ({ verifyStatus }) => verifyStatus === 'none' || verifyStatus === 'stale',
      ).length
      const prefix = skipped ? 'Đề chưa đổi từ lần kiểm tra trước. ' : ''
      if (unchecked > 0) {
        toast.warning(
          `Có ${unchecked} câu vừa đổi nội dung nên chưa được kiểm tra. Bấm "Kiểm tra đáp án" lần nữa`,
        )
      } else if (mismatches > 0)
        toast.warning(`${prefix}Có ${mismatches} câu lệch đáp án, cần xem lại`)
      else toast.success(`${prefix}Mọi đáp án đều khớp với bài giải của AI`)
    },
    onError: showError,
  })
}

/** AI vẽ hình cho một câu đã lưu; máy chủ lưu luôn hình vào câu. */
export function useDrawFigure(examId: string) {
  const queryClient = useQueryClient()
  const { queryKey } = examQuery(examId)
  return useMutation({
    mutationFn: (questionId: string) =>
      request(
        client.exams[':id'].figure[':questionId'].$post({
          param: { id: examId, questionId },
          json: {},
        }),
        FigureResultSchema,
      ),
    onSuccess: ({ figureSvg }, questionId) => {
      const detail = queryClient.getQueryData(queryKey)
      if (detail) {
        const questions = detail.exam.questions.map((question) =>
          question.id === questionId ? { ...question, figureSvg } : question,
        )
        queryClient.setQueryData(queryKey, replaceQuestions(detail, questions))
      }
      void refreshRecords(queryClient)
      toast.success('Đã vẽ hình minh họa')
    },
    onError: showError,
  })
}
