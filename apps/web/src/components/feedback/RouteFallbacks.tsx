/** Trạng thái chung của router: đang chuyển trang, lỗi khi mở trang, địa chỉ không tồn tại. */
import { type ErrorComponentProps, Link, useRouter } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { PageSkeleton } from './skeletons'

export function RoutePending() {
  return (
    <div className="mx-auto max-w-[80rem] px-4 py-9 sm:px-6 lg:px-10">
      <PageSkeleton />
    </div>
  )
}

export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter()
  return (
    <div className="mx-auto max-w-3xl py-10">
      <ErrorState
        error={error}
        title="Chưa mở được trang này"
        titleAs="h1"
        onRetry={() => void router.invalidate()}
      />
    </div>
  )
}

export function RouteNotFound() {
  return (
    <main className="mx-auto max-w-3xl py-10">
      <EmptyState
        illustration="torn"
        title="Không có trang này"
        titleAs="h1"
        description="Địa chỉ có thể đã gõ nhầm, hoặc trang đã bị xóa."
        action={
          <Button asChild variant="outline">
            <Link to="/">Về trang Tổng quan</Link>
          </Button>
        }
      />
    </main>
  )
}
