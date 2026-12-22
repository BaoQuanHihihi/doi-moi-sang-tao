import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/de/$id/')({
  head: () => ({ meta: [{ title: 'Xem đề | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Xem đề"
      description="Đề dạng trang giấy A4, sửa câu hỏi và in đề sẽ nằm ở đây."
    />
  ),
})
