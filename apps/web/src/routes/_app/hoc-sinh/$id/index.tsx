import { createFileRoute } from '@tanstack/react-router'
import { OverviewTab } from '@/features/students/overview/OverviewTab'

export const Route = createFileRoute('/_app/hoc-sinh/$id/')({
  head: () => ({ meta: [{ title: 'Hồ sơ học sinh | Đề Vừa Sức' }] }),
  component: OverviewRoute,
})

function OverviewRoute() {
  const { id } = Route.useParams()
  return <OverviewTab studentId={id} />
}
