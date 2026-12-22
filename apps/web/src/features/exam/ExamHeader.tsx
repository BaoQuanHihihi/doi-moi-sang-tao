import { EXAM_KIND_LABELS, type ExamDetail } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatShortDate } from '@/lib/format'

/** Đường về lịch sử đề của em. */
export function BackToStudent({ student }: { student: ExamDetail['student'] }) {
  return (
    <Link
      to="/hoc-sinh/$id/lich-su"
      params={{ id: student.id }}
      className="-mt-3 mb-1 inline-flex h-11 items-center gap-1.5 rounded-md text-sm font-medium text-ink-soft hover:text-ink"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Các đề của {student.name}
    </Link>
  )
}

interface ExamHeaderProps {
  detail: ExamDetail
  /** Nút hành động chính của màn hình. */
  actions?: ReactNode
  className?: string
}

/** Phần đầu của màn hình xem đề và kết quả. */
export function ExamHeader({ detail, actions, className }: ExamHeaderProps) {
  const { exam, student } = detail
  return (
    <header className={cn('mb-5 print:hidden', className)}>
      <BackToStudent student={student} />
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-80">
          <h1 className="text-2xl font-bold text-pretty">
            <span className="highlight-stroke">{exam.title}</span>
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {EXAM_KIND_LABELS[exam.kind]}, nội dung lớp {exam.gradeOfContent}, soạn ngày{' '}
            {formatShortDate(exam.createdAt)}
          </p>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  )
}
