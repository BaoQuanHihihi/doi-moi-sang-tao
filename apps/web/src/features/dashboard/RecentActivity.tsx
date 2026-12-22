import { FIT_LABELS } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ErrorState } from '@/components/feedback/ErrorState'
import { RowListSkeleton } from '@/components/feedback/skeletons'
import { Sheet } from '@/components/Sheet'
import { formatShortDate } from '@/lib/format'
import { examsQuery } from '@/lib/queries'
import { type Activity, recentActivities } from './activity'

const ACTIVITY_LIMIT = 6

function ActivityRow({ activity: { at, kind, exam } }: { activity: Activity }) {
  const { graded } = exam
  return (
    <li className="grid grid-cols-[4.5rem_1fr]">
      {/* Ngày nằm ngoài lề đỏ như khi ghi vở. */}
      <time
        dateTime={new Date(at).toISOString()}
        className="border-r border-margin-red py-3 pr-3 text-right text-sm font-medium text-ink-soft tabular-nums"
      >
        {formatShortDate(at)}
      </time>
      <p className="py-3 pr-5 pl-4 text-sm text-pretty">
        {kind === 'graded' ? 'Chấm' : 'Soạn'}{' '}
        <Link
          to={kind === 'graded' ? '/de/$id/ket-qua' : '/de/$id'}
          params={{ id: exam.id }}
          className="font-semibold underline-offset-4 hover:underline"
        >
          {exam.title}
        </Link>{' '}
        cho {exam.studentName}
        {kind === 'graded' && graded
          ? `: đúng ${graded.correct}/${exam.questionCount} câu, ${FIT_LABELS[graded.fit].toLowerCase()}.`
          : `, ${exam.questionCount} câu.`}
      </p>
    </li>
  )
}

export function RecentActivity() {
  const { data, error, isPending, isFetching, refetch } = useQuery(examsQuery)
  const activities = recentActivities(data ?? [], ACTIVITY_LIMIT)
  return (
    <Sheet title="Hoạt động gần đây">
      {isPending ? (
        <RowListSkeleton label="Đang tải hoạt động gần đây" />
      ) : !data ? (
        <ErrorState
          error={error}
          title="Chưa tải được hoạt động gần đây"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : activities.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-ink-soft">
          Đề bạn soạn và chấm sẽ được ghi lại ở đây.
        </p>
      ) : (
        <ul>
          {activities.map((activity) => (
            <ActivityRow key={activity.id} activity={activity} />
          ))}
        </ul>
      )}
    </Sheet>
  )
}
