import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/kho-loi')({
  head: () => ({ meta: [{ title: 'Kho lỗi | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Kho lỗi"
      description="Các lỗi hay gặp theo kỹ năng, kèm cách nhắc, sẽ nằm ở đây."
    />
  ),
})
