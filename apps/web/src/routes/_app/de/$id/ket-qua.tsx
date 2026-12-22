import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

export const Route = createFileRoute('/_app/de/$id/ket-qua')({
  head: () => ({ meta: [{ title: 'Kết quả và phân tích | Đề Vừa Sức' }] }),
  component: () => (
    <ComingSoon
      title="Kết quả và phân tích"
      description="Điểm, câu đúng sai và gợi ý cho đề kế tiếp sẽ nằm ở đây."
    />
  ),
})
