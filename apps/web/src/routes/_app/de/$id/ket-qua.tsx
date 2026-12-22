import { createFileRoute } from '@tanstack/react-router'
import { ResultsPage } from '@/features/results/ResultsPage'

export const Route = createFileRoute('/_app/de/$id/ket-qua')({
  head: () => ({ meta: [{ title: 'Kết quả và phân tích | Đề Vừa Sức' }] }),
  component: ResultsRoute,
})

function ResultsRoute() {
  const { id } = Route.useParams()
  return <ResultsPage examId={id} />
}
