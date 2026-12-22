import type { ExamListItem } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { MathText } from '@/components/math/MathText'
import { Sheet } from '@/components/Sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { formatShortDate } from '@/lib/format'
import { examQuery, studentExamsQuery } from '@/lib/queries'
import { latestGraded } from '../insights'

function AnalysisSkeleton() {
  return (
    <div className="grid gap-3 p-5">
      <span role="status" className="sr-only">
        Đang tải phân tích gần nhất
      </span>
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="mt-3 h-16" />
    </div>
  )
}

function AnalysisBody({ exam }: { exam: ExamListItem }) {
  const { data, error, isPending, isFetching, refetch } = useQuery(examQuery(exam.id))
  if (isPending) return <AnalysisSkeleton />
  if (!data) {
    return (
      <ErrorState
        error={error}
        title="Chưa tải được phân tích"
        onRetry={() => refetch()}
        retrying={isFetching}
      />
    )
  }
  const resultLink = (
    <Link
      to="/de/$id/ket-qua"
      params={{ id: exam.id }}
      className="font-semibold underline underline-offset-4"
    >
      {exam.title}
    </Link>
  )
  if (!data.analysis) {
    return (
      <p className="p-5 text-pretty">
        Đề {resultLink} đã chấm nhưng chưa có phân tích. Mở kết quả đề để phân tích lại.
      </p>
    )
  }
  const { overview, patterns, nextSuggestion } = data.analysis
  return (
    <div className="grid gap-5 p-5">
      <p className="text-sm text-ink-soft">
        Từ đề {resultLink}
        {exam.graded && `, chấm ngày ${formatShortDate(exam.graded.gradedAt)}`}
      </p>
      <p className="max-w-[70ch] text-pretty">
        <MathText>{overview}</MathText>
      </p>
      {patterns.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold">Lỗi lặp lại</h3>
          <ul className="mt-1 divide-y divide-rule border-y border-rule">
            {patterns.map((pattern) => (
              <li key={pattern} className="py-2.5 font-medium text-pretty">
                <MathText>{pattern}</MathText>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <h3 className="text-sm font-semibold">Gợi ý cho đề kế tiếp</h3>
        <p className="mt-1 max-w-[70ch] text-pretty">
          <MathText>{nextSuggestion}</MathText>
        </p>
      </div>
    </div>
  )
}

/** Phân tích AI của đề được chấm gần nhất (F08). */
export function LatestAnalysis({ studentId }: { studentId: string }) {
  const { data, error, isPending, isFetching, refetch } = useQuery(studentExamsQuery(studentId))
  const latest = data && latestGraded(data)
  return (
    <Sheet title="Phân tích gần nhất">
      {isPending ? (
        <AnalysisSkeleton />
      ) : !data ? (
        <ErrorState
          error={error}
          title="Chưa tải được các đề của em"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : latest ? (
        <AnalysisBody exam={latest} />
      ) : (
        <EmptyState
          illustration="sheet"
          title="Chưa có đề nào được chấm"
          description="Soạn đề kiểm tra đầu vào, cho em làm rồi chấm. Nhận xét về lỗi lặp lại sẽ hiện ở đây."
        />
      )}
    </Sheet>
  )
}
