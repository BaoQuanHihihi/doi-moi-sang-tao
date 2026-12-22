import { RowListSkeleton, StatCardSkeleton } from '@/components/feedback/skeletons'
import { Sheet } from '@/components/Sheet'

/** Khung chờ của trang Tổng quan: đúng bố cục thật, tiêu đề các khối hiện sẵn. */
export function DashboardSkeleton() {
  return (
    <>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sheet border border-rule bg-rule shadow-sheet lg:grid-cols-4 [&>div]:bg-sheet">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
        <Sheet title="Cần chú ý">
          <RowListSkeleton label="Đang tải học sinh cần chú ý" />
        </Sheet>
        <Sheet title="Đề chưa chấm">
          <RowListSkeleton rows={2} label="Đang tải đề chưa chấm" />
        </Sheet>
      </div>
    </>
  )
}
