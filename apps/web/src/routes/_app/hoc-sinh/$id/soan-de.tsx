import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/hoc-sinh/$id/soan-de')({
  head: () => ({ meta: [{ title: 'Soạn đề | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Soạn đề"
      description="Chọn chủ đề, cơ cấu câu hỏi và xem trước đề sẽ nằm ở đây."
    />
  ),
})
