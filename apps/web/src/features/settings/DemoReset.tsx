import { DemoResetSchema } from '@dvs/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { client, request } from '@/lib/api'
import { messageOf } from '@/lib/errors'

/** Khôi phục dữ liệu mẫu, chỉ hiện với tài khoản dùng thử (F16). */
export function DemoReset() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const reset = useMutation({
    mutationFn: () => request(client.demo.reset.$post(), DemoResetSchema),
    onSuccess: async ({ students, exams }) => {
      toast.success('Đã khôi phục dữ liệu mẫu', {
        description: `${students} học sinh, ${exams} đề.`,
      })
      // Tên và xưng hô của tài khoản cũng về mặc định nên nạp lại cả phiên.
      await queryClient.invalidateQueries({ refetchType: 'all' })
      await router.invalidate()
    },
    onError: (error) => toast.error(messageOf(error)),
  })
  return (
    <ConfirmDialog
      trigger={<Button variant="outline">Khôi phục dữ liệu mẫu</Button>}
      first={{
        title: 'Khôi phục dữ liệu mẫu?',
        description:
          'Mọi học sinh, đề, kết quả chấm và báo cáo trong tài khoản dùng thử sẽ bị xóa, thay bằng 3 học sinh mẫu ban đầu.',
      }}
      second={{
        title: 'Những gì bạn đã thêm sẽ mất hẳn',
        description: 'Không lấy lại được sau khi khôi phục. Bạn chắc chắn muốn làm vậy?',
      }}
      confirmLabel="Khôi phục dữ liệu mẫu"
      onConfirm={() => reset.mutateAsync()}
    />
  )
}
