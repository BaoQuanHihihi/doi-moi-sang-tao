import type { ExamListItem } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { TriangleAlert } from 'lucide-react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { formatDaysAgo } from '@/lib/format'

function UngradedRow({ exam }: { exam: ExamListItem }) {
  return (
    <li className="px-5 py-4">
      <Link
        to="/de/$id"
        params={{ id: exam.id }}
        className="font-semibold text-pretty underline-offset-4 hover:underline"
      >
        {exam.title}
      </Link>
      <p className="mt-0.5 text-sm text-ink-soft">
        {exam.studentName}, {exam.questionCount} câu, soạn {formatDaysAgo(exam.createdAt)}
      </p>
      {exam.mismatchCount > 0 && (
        <p className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-gap">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {exam.mismatchCount} câu lệch đáp án, nên xem lại trước khi chấm
        </p>
      )}
      <Button asChild variant="outline" size="sm" className="mt-3 max-sm:w-full">
        <Link to="/de/$id/cham" params={{ id: exam.id }} aria-label={`Chấm bài: ${exam.title}`}>
          Chấm bài
        </Link>
      </Button>
    </li>
  )
}

export function UngradedExams({ exams }: { exams: readonly ExamListItem[] }) {
  return (
    <Sheet
      title="Đề chưa chấm"
      aside={exams.length > 0 && <span className="text-sm text-ink-soft">{exams.length} đề</span>}
    >
      {exams.length === 0 ? (
        <EmptyState
          illustration="done"
          title="Không còn đề nào chờ chấm"
          description="Đề soạn xong mà chưa chấm sẽ nằm ở đây."
        />
      ) : (
        <ul className="divide-y divide-rule">
          {exams.map((exam) => (
            <UngradedRow key={exam.id} exam={exam} />
          ))}
        </ul>
      )}
    </Sheet>
  )
}
