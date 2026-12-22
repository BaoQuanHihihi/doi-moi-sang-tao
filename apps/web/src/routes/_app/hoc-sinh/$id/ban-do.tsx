import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/hoc-sinh/$id/ban-do')({
  head: () => ({ meta: [{ title: 'Bản đồ lỗ hổng | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Bản đồ lỗ hổng"
      description="Trạng thái từng kỹ năng của em theo chủ đề sẽ nằm ở đây."
    />
  ),
})
