import { createFileRoute } from '@tanstack/react-router'
import { ExamHistory } from '@/features/students/ExamHistory'

export const Route = createFileRoute('/_app/hoc-sinh/$id/lich-su')({
  head: () => ({ meta: [{ title: 'Lịch sử đề | Đề Vừa Sức' }] }),
  component: HistoryRoute,
})

function HistoryRoute() {
  const { id } = Route.useParams()
  return <ExamHistory studentId={id} />
}
