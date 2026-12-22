import { createFileRoute } from '@tanstack/react-router'
import { ErrorLibraryPage } from '@/features/error-library/ErrorLibraryPage'

export const Route = createFileRoute('/_app/kho-loi')({
  head: () => ({ meta: [{ title: 'Kho lỗi | Đề Vừa Sức' }] }),
  component: ErrorLibraryPage,
})
