import { useQuery } from '@tanstack/react-query'
import { ProgressChart } from '@/components/charts/ProgressChart'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Sheet } from '@/components/Sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { progressQuery } from '@/lib/queries'

export function ProgressSheet({ studentId }: { studentId: string }) {
  const { data, error, isPending, isFetching, refetch } = useQuery(progressQuery(studentId))
  return (
    <Sheet title="Tiến độ">
      {isPending ? (
        <div className="grid gap-4 p-5">
          <span role="status" className="sr-only">
            Đang tải biểu đồ tiến độ
          </span>
          <Skeleton className="h-44" />
          <Skeleton className="h-32" />
        </div>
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
        <ProgressChart points={data} />
      )}
    </Sheet>
  )
}
