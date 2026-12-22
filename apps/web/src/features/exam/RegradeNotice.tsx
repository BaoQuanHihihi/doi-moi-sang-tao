import type { ExamDetail } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { TriangleAlert } from 'lucide-react'
import { outdatedNumbers } from './questionList'

/** Đáp án của đề đã đổi sau khi chấm, nên điểm đang hiện không còn đúng. */
export function RegradeNotice({ detail, className }: { detail: ExamDetail; className?: string }) {
  const numbers = outdatedNumbers(detail)
  if (numbers.length === 0) return null
  return (
    <div className={className}>
      <p className="mb-5 flex items-start gap-2 rounded-sm bg-gap-wash px-4 py-3 text-sm text-pretty print:hidden">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-gap" aria-hidden />
        <span>
          Đáp án câu {numbers.join(', ')} đã đổi sau khi chấm, nên điểm và phân tích chưa khớp.{' '}
          <Link
            to="/de/$id/cham"
            params={{ id: detail.exam.id }}
            className="font-semibold underline underline-offset-4"
          >
            Mở kết quả chấm và lưu lại
          </Link>
        </span>
      </p>
    </div>
  )
}
