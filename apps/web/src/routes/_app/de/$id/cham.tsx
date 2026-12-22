import { createFileRoute } from '@tanstack/react-router'
import { GradingPage } from '@/features/grading/GradingPage'

export const Route = createFileRoute('/_app/de/$id/cham')({
  head: () => ({ meta: [{ title: 'Chấm bài | Đề Vừa Sức' }] }),
  component: GradingRoute,
})

function GradingRoute() {
  const { id } = Route.useParams()
  return <GradingPage examId={id} />
}
