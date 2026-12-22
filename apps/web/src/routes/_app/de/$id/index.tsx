import { createFileRoute } from '@tanstack/react-router'
import { ExamPage } from '@/features/exam/ExamPage'

export const Route = createFileRoute('/_app/de/$id/')({
  head: () => ({ meta: [{ title: 'Xem đề | Đề Vừa Sức' }] }),
  component: ExamRoute,
})

function ExamRoute() {
  const { id } = Route.useParams()
  return <ExamPage examId={id} />
}
