import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonTab } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/hoc-sinh/$id/ban-do')({
  head: () => ({ meta: [{ title: 'Bản đồ lỗ hổng | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoonTab
      title="Bản đồ lỗ hổng"
      description="Trạng thái từng kỹ năng của em theo chủ đề sẽ nằm ở đây."
    />
  ),
})
