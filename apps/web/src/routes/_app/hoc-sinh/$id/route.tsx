import { createFileRoute } from '@tanstack/react-router'
import { StudentLayout } from '@/features/students/StudentLayout'

export const Route = createFileRoute('/_app/hoc-sinh/$id')({
  component: StudentRoute,
})

function StudentRoute() {
  const { id } = Route.useParams()
  // `key`: sang hồ sơ em khác thì mọi thứ đang mở dở của em trước phải bỏ đi.
  return <StudentLayout key={id} studentId={id} />
}
