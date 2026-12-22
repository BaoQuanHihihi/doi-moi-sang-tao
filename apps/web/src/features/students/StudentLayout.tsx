import { useQuery } from '@tanstack/react-query'
import { Link, Outlet } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { ErrorState } from '@/components/feedback/ErrorState'
import { StudentAvatar } from '@/components/StudentAvatar'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/lib/errors'
import { studentQuery } from '@/lib/queries'
import { StudentMenu } from './StudentMenu'
import { StudentTabs } from './StudentTabs'

function HeaderSkeleton() {
  return (
    <div className="mb-5 flex items-center gap-4">
      <span role="status" className="sr-only">
        Đang tải hồ sơ
      </span>
      <Skeleton className="size-14 rounded-full" />
      <div>
        <Skeleton className="h-9 w-44" />
        <Skeleton className="mt-2 h-4 w-20" />
      </div>
    </div>
  )
}

/** Phần chung của mọi trang trong hồ sơ một em: tên, thao tác, dãy tab. */
export function StudentLayout({ studentId }: { studentId: string }) {
  const { data: student, error, isPending, isFetching, refetch } = useQuery(studentQuery(studentId))
  if (!isPending && !student) {
    const isMissing = error instanceof ApiError && error.status === 404
    return (
      <>
        <ErrorState
          error={error}
          title={isMissing ? 'Không có hồ sơ này' : 'Chưa tải được hồ sơ'}
          {...(isMissing ? {} : { onRetry: () => void refetch(), retrying: isFetching })}
        />
        <p className="text-center">
          <Link to="/hoc-sinh" className="font-semibold underline underline-offset-4">
            Về danh sách học sinh
          </Link>
        </p>
      </>
    )
  }
  return (
    <>
      <Link
        to="/hoc-sinh"
        className="-mt-3 mb-1 inline-flex h-11 items-center gap-1.5 rounded-md text-sm font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Học sinh
      </Link>
      {student ? (
        <header className="mb-5 flex items-center gap-4">
          <StudentAvatar
            name={student.name}
            color={student.avatarColor}
            className="size-14 text-xl"
          />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-bold sm:text-3xl">
              <span className="highlight-stroke">{student.name}</span>
            </h1>
            <p className="mt-0.5 text-sm text-ink-soft">
              Lớp {student.grade}
              {student.archivedAt !== null && ', đã lưu trữ'}
            </p>
          </div>
          <StudentMenu student={student} />
        </header>
      ) : (
        <HeaderSkeleton />
      )}
      <StudentTabs studentId={studentId} />
      <Outlet />
    </>
  )
}
