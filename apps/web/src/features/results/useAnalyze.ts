import { AnalyzeResultSchema } from '@dvs/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { client, request } from '@/lib/api'
import { messageOf } from '@/lib/errors'
import { examQuery, refreshRecords } from '@/lib/queries'

/** Phân tích lại một đề đã chấm (F08). */
export function useAnalyze(examId: string) {
  const queryClient = useQueryClient()
  const { queryKey } = examQuery(examId)
  return useMutation({
    mutationFn: () =>
      request(client.exams[':id'].analyze.$post({ param: { id: examId } }), AnalyzeResultSchema),
    onSuccess: ({ analysis }) => {
      queryClient.setQueryData(queryKey, (detail) => detail && { ...detail, analysis })
      toast.success('Đã phân tích lại')
    },
    onError: (error) => toast.error(messageOf(error)),
    // Kể cả khi lỗi: đề có thể vừa được chấm lại ở nơi khác (409), cần hiện bản mới nhất.
    onSettled: () => void refreshRecords(queryClient),
  })
}
