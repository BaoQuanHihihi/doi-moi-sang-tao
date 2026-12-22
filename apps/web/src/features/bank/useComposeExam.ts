import { type ComposeExam, ExamCreatedSchema } from '@dvs/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { client, request } from '@/lib/api'
import { messageOf } from '@/lib/errors'
import { refreshRecords } from '@/lib/queries'

/** Lưu đề ghép từ ngân hàng (F11). Câu được sao chép nên sửa đề mới không đụng câu gốc. */
export function useComposeExam() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (json: ComposeExam) =>
      request(client.exams.compose.$post({ json }), ExamCreatedSchema),
    onSuccess: () => {
      void refreshRecords(queryClient)
      toast.success('Đã lưu đề')
    },
    onError: (error) => toast.error(messageOf(error)),
  })
}
