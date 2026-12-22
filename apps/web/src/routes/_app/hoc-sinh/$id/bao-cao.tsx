import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonTab } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/hoc-sinh/$id/bao-cao')({
  head: () => ({ meta: [{ title: 'Báo cáo phụ huynh | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoonTab
      title="Báo cáo phụ huynh"
      description="Tạo, sửa và chia sẻ báo cáo tiến bộ sẽ nằm ở đây."
    />
  ),
})
