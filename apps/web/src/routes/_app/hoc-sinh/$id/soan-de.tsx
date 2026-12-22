import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { ComposePage } from '@/features/compose/ComposePage'

/** `?skills=a,b`: mở sẵn các kỹ năng này (nút "Soạn đề lấp lỗ hổng"). */
const SearchSchema = z.object({ skills: z.string().optional().catch(undefined) })

export const Route = createFileRoute('/_app/hoc-sinh/$id/soan-de')({
  validateSearch: SearchSchema,
  head: () => ({ meta: [{ title: 'Soạn đề | Đề Vừa Sức' }] }),
  component: ComposeRoute,
})

function ComposeRoute() {
  const { id } = Route.useParams()
  const { skills } = Route.useSearch()
  return <ComposePage studentId={id} skills={skills} />
}
