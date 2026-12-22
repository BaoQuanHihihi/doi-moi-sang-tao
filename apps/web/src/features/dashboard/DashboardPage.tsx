import type { Dashboard } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { formatLongDate } from '@/lib/format'
import { dashboardQuery } from '@/lib/queries'
import { AttentionList } from './AttentionList'
import { DashboardSkeleton } from './DashboardSkeleton'
import { DashboardStats } from './DashboardStats'
import { RecentActivity } from './RecentActivity'
import { summarizeToday } from './summary'
import { UngradedExams } from './UngradedExams'

function FirstStudent() {
  return (
    <Sheet title="Bắt đầu">
      <EmptyState
        illustration="notebook"
        title="Thêm học sinh đầu tiên"
        description="Ghi lớp và vài dòng về chỗ em hay sai. Đề soạn ra sẽ bám theo những ghi chú đó."
        action={
          <Button asChild>
            <Link to="/hoc-sinh">Thêm học sinh</Link>
          </Button>
        }
      />
    </Sheet>
  )
}

function DashboardContent({ data }: { data: Dashboard }) {
  if (data.stats.studentCount === 0) return <FirstStudent />
  return (
    <>
      <DashboardStats stats={data.stats} />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.45fr_1fr] lg:grid-rows-[auto_1fr]">
        <AttentionList items={data.attention} />
        <div className="lg:row-span-2">
          <UngradedExams exams={data.ungradedExams} />
        </div>
        <RecentActivity />
      </div>
    </>
  )
}

export function DashboardPage() {
  const { data, error, isPending, isFetching, refetch } = useQuery(dashboardQuery)
  const today = formatLongDate(Date.now())
  return (
    <>
      <PageHeader
        title="Tổng quan"
        description={data ? `${today}. ${summarizeToday(data)}` : `${today}.`}
      />
      {isPending ? (
        <DashboardSkeleton />
      ) : !data ? (
        <Sheet title="Tổng quan hôm nay">
          <ErrorState
            error={error}
            title="Chưa tải được số liệu tổng quan"
            onRetry={() => refetch()}
            retrying={isFetching}
          />
        </Sheet>
      ) : (
        <DashboardContent data={data} />
      )}
    </>
  )
}
