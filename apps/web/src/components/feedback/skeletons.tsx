/** Khung chờ theo đúng hình dạng nội dung sắp hiện, để trang không nhảy khi tải xong. */
import { Skeleton } from '@/components/ui/skeleton'

const keys = (count: number) => Array.from({ length: count }, (_, index) => index)

interface LoadingProps {
  /** Trình đọc màn hình đọc câu này, ví dụ "Đang tải tổng quan". */
  label: string
}

const LoadingLabel = ({ label }: LoadingProps) => (
  <span role="status" className="sr-only">
    {label}
  </span>
)

/** Khớp với `StatCard`. */
export function StatCardSkeleton() {
  return (
    <div className="p-5">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="mt-4 h-9 w-16" />
    </div>
  )
}

/** Khớp với danh sách dòng: hình tròn, hai dòng chữ, nút bên phải. */
export function RowListSkeleton({ rows = 3, label }: { rows?: number } & LoadingProps) {
  return (
    <div className="divide-y divide-rule">
      <LoadingLabel label={label} />
      {keys(rows).map((key) => (
        <div key={key} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="mt-2.5 h-3.5 w-3/5" />
          </div>
          <Skeleton className="h-9 w-20 rounded-md max-sm:hidden" />
        </div>
      ))}
    </div>
  )
}

/** Trang chờ chung khi đang chuyển route. */
export function PageSkeleton() {
  return (
    <div>
      <LoadingLabel label="Đang tải trang" />
      <Skeleton className="h-9 w-52" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      <Skeleton className="mt-8 h-64 w-full" />
    </div>
  )
}
