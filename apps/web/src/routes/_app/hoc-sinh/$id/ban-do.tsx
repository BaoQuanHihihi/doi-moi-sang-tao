import { createFileRoute } from '@tanstack/react-router'
import { SkillMapPage } from '@/features/skill-map/SkillMapPage'

export const Route = createFileRoute('/_app/hoc-sinh/$id/ban-do')({
  head: () => ({ meta: [{ title: 'Bản đồ lỗ hổng | Đề Vừa Sức' }] }),
  component: SkillMapRoute,
})

function SkillMapRoute() {
  const { id } = Route.useParams()
  return <SkillMapPage studentId={id} />
}
