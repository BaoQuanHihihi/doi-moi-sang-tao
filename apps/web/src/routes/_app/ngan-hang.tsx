import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/ngan-hang')({
  head: () => ({ meta: [{ title: 'Ngân hàng câu hỏi | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Ngân hàng câu hỏi"
      description="Tìm, lọc câu hỏi và ghép thành đề mới sẽ nằm ở đây."
    />
  ),
})
