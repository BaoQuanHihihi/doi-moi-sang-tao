import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/hoc-sinh/')({
  head: () => ({ meta: [{ title: 'Học sinh | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Học sinh"
      description="Danh sách học sinh, tìm kiếm và thêm học sinh mới sẽ nằm ở đây."
    />
  ),
})
