import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/hoc-sinh/$id/')({
  head: () => ({ meta: [{ title: 'Hồ sơ học sinh | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Hồ sơ học sinh"
      description="Ghi chú, phân tích gần nhất và biểu đồ tiến độ của em sẽ nằm ở đây."
    />
  ),
})
