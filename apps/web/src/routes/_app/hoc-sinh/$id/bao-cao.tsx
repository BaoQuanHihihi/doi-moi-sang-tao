import { createFileRoute } from '@tanstack/react-router'
import { ReportsPage } from '@/features/reports/ReportsPage'

export const Route = createFileRoute('/_app/hoc-sinh/$id/bao-cao')({
  head: () => ({ meta: [{ title: 'Báo cáo phụ huynh | Đề Vừa Sức' }] }),
  component: ReportsRoute,
})

function ReportsRoute() {
  const { id } = Route.useParams()
  return <ReportsPage studentId={id} />
}
