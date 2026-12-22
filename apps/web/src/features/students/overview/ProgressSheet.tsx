import { useQuery } from '@tanstack/react-query'
import { lazyRouteComponent } from '@tanstack/react-router'
import { Suspense } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Sheet } from '@/components/Sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { progressQuery } from '@/lib/queries'

// Thư viện biểu đồ nặng nhất ứng dụng: chỉ tải khi có số liệu để vẽ, để phần còn lại của trang hiện trước.
// Dùng bản lazy của router: tab mở từ trước lần triển khai mới sẽ tự tải lại trang khi file cũ không còn.
const ProgressChart = lazyRouteComponent(
  () => import('@/components/charts/ProgressChart'),
  'ProgressChart',
)

function ChartSkeleton() {
  return (
    <div className="grid gap-4 p-5">
      <span role="status" className="sr-only">
        Đang tải biểu đồ tiến độ
      </span>
      <Skeleton className="h-44" />
      <Skeleton className="h-32" />
    </div>
  )
}

export function ProgressSheet({ studentId }: { studentId: string }) {
  const { data, error, isPending, isFetching, refetch } = useQuery(progressQuery(studentId))
  return (
    <Sheet title="Tiến độ">
      {isPending ? (
        <ChartSkeleton />
      ) : !data ? (
        <ErrorState
          error={error}
          title="Chưa tải được biểu đồ tiến độ"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : data.length === 0 ? (
        <EmptyState
          illustration="ruler"
          title="Chưa có gì để vẽ"
          description="Chấm xong đề đầu tiên, tỉ lệ đúng và số kỹ năng đã lấp sẽ hiện ở đây."
        />
      ) : (
        <Suspense fallback={<ChartSkeleton />}>
          <ProgressChart points={data} />
        </Suspense>
      )}
    </Sheet>
  )
}
