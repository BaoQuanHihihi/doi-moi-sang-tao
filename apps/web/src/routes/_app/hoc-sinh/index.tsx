import { createFileRoute } from '@tanstack/react-router'
import { StudentsPage } from '@/features/students/StudentsPage'

export const Route = createFileRoute('/_app/hoc-sinh/')({
  head: () => ({ meta: [{ title: 'Học sinh | Lumath' }] }),
  component: StudentsPage,
})
