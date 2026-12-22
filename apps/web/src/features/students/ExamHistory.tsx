import { EXAM_KIND_LABELS, type ExamListItem, FIT_LABELS, type Topic } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { TriangleAlert } from 'lucide-react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { RowListSkeleton } from '@/components/feedback/skeletons'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { formatShortDate } from '@/lib/format'
import { curriculumQuery, studentExamsQuery } from '@/lib/queries'

function ExamResult({ exam }: { exam: ExamListItem }) {
  const { graded } = exam
  if (!graded) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link to="/de/$id/cham" params={{ id: exam.id }} aria-label={`Chấm bài: ${exam.title}`}>
          Chấm bài
        </Link>
      </Button>
    )
  }
  return (
    <Link
      to="/de/$id/ket-qua"
      params={{ id: exam.id }}
      // Tên đọc được phải mở đầu bằng chữ đang hiện (điểm và độ vừa sức).
      aria-label={`${graded.correct}/${exam.questionCount} ${FIT_LABELS[graded.fit]}: xem kết quả`}
      className="flex min-h-11 items-baseline gap-x-3 rounded-md underline-offset-4 hover:underline sm:flex-col sm:items-end sm:gap-0"
    >
      <span className="text-xl font-bold tabular-nums">
        {graded.correct}/{exam.questionCount}
      </span>{' '}
      <span className="text-sm text-ink-soft">{FIT_LABELS[graded.fit]}</span>
    </Link>
  )
}

function ExamRow({ exam, topicTitles }: { exam: ExamListItem; topicTitles: readonly string[] }) {
  return (
    <li className="grid grid-cols-[4.25rem_1fr] sm:grid-cols-[5.5rem_1fr]">
      <time
        dateTime={new Date(exam.createdAt).toISOString()}
        className="border-r border-margin-red py-4 pr-3 text-right text-sm font-medium text-ink-soft tabular-nums"
      >
        {formatShortDate(exam.createdAt)}
      </time>
      <div className="flex flex-col gap-x-6 gap-y-2 py-4 pr-5 pl-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            to="/de/$id"
            params={{ id: exam.id }}
            className="font-semibold text-pretty underline-offset-4 hover:underline"
          >
            {exam.title}
          </Link>
          <p className="mt-0.5 text-sm text-pretty text-ink-soft">
            {EXAM_KIND_LABELS[exam.kind]}, {exam.questionCount} câu
          </p>
          {topicTitles.length > 0 && (
            <p className="text-sm text-pretty text-ink-soft">Chủ đề: {topicTitles.join('; ')}</p>
          )}
          {exam.mismatchCount > 0 && (
            <p className="mt-1 flex items-start gap-1.5 text-sm font-medium text-gap">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {exam.mismatchCount} câu lệch đáp án
            </p>
          )}
        </div>
        <div className="shrink-0">
          <ExamResult exam={exam} />
        </div>
      </div>
    </li>
  )
}

/** Tab Lịch sử đề: mọi đề của em, mới nhất trước, ngày ghi ngoài lề. */
export function ExamHistory({ studentId }: { studentId: string }) {
  const { data, error, isPending, isFetching, refetch } = useQuery(studentExamsQuery(studentId))
  const { data: grades } = useQuery(curriculumQuery)
  const titles = new Map(
    (grades ?? [])
      .flatMap((entry): readonly Topic[] => entry.topics)
      .map((topic) => [topic.id, topic.title]),
  )
  const titlesOf = (exam: ExamListItem) =>
    exam.topicIds.flatMap((id) => {
      const title = titles.get(id)
      return title ? [title] : []
    })
  return (
    <Sheet
      title="Lịch sử đề"
      aside={
        data && data.length > 0 && <span className="text-sm text-ink-soft">{data.length} đề</span>
      }
    >
      {isPending ? (
        <RowListSkeleton label="Đang tải lịch sử đề" />
      ) : !data ? (
        <ErrorState
          error={error}
          title="Chưa tải được lịch sử đề"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : data.length === 0 ? (
        <EmptyState
          illustration="sheet"
          title="Em chưa có đề nào"
          description="Nên bắt đầu bằng đề kiểm tra đầu vào để biết em hổng chỗ nào."
          action={
            <Button asChild>
              <Link to="/hoc-sinh/$id/soan-de" params={{ id: studentId }}>
                Soạn đề đầu tiên
              </Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-rule">
          {data.map((exam) => (
            <ExamRow key={exam.id} exam={exam} topicTitles={titlesOf(exam)} />
          ))}
        </ul>
      )}
    </Sheet>
  )
}
