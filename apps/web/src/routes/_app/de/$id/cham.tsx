import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/de/$id/cham')({
  head: () => ({ meta: [{ title: 'Chấm bài | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Chấm bài"
      description="Chấm nhanh từng câu và ghi nguyên nhân sai sẽ nằm ở đây."
    />
  ),
})
