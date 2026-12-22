import { GradingOutcomeSchema, type GradingRequest } from '@dvs/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { client, request } from '@/lib/api'
import { ApiError, messageOf } from '@/lib/errors'
import { examQuery, refreshRecords } from '@/lib/queries'

/** Đề được chấm lại ở nơi khác đúng lúc đang phân tích: đã có kết quả mới hơn để xem. */
export const isGradingOutdated = (error: Error): boolean =>
  error instanceof ApiError && error.code === 'grading_changed'

/**
 * Lưu kết quả chấm; máy chủ phân tích luôn (R4). Phân tích hỏng thì kết quả chấm vẫn đã lưu.
 * Chuyển trang để nơi gọi làm trong `mutate(…, { onSuccess })`: gia sư đã sang trang khác thì
 * không bị kéo về.
 */
export function useSaveGrading(examId: string) {
  const queryClient = useQueryClient()
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: examQuery(examId).queryKey })
    void refreshRecords(queryClient)
  }
  return useMutation({
    mutationFn: (json: GradingRequest) =>
      request(
        client.exams[':id'].grading.$put({ param: { id: examId }, json }),
        GradingOutcomeSchema,
      ),
    onSuccess: async ({ analysisError }) => {
      await refresh()
      if (analysisError) {
        toast.warning(`Đã lưu kết quả chấm nhưng chưa phân tích được. ${analysisError.message}`)
      } else toast.success('Đã lưu kết quả chấm')
    },
    onError: async (error) => {
      if (isGradingOutdated(error)) await refresh()
      toast.error(messageOf(error))
    },
  })
}
