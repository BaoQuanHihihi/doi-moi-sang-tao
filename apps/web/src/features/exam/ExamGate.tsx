import type { ExamDetail } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/lib/errors'
import { examQuery } from '@/lib/queries'

function ExamSkeleton() {
  return (
    <div>
      <span role="status" className="sr-only">
        Đang tải đề
      </span>
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-4 h-9 w-4/5 max-w-xl" />
      <Skeleton className="mt-3 h-4 w-56" />
      <Skeleton className="mx-auto mt-8 h-[32rem] w-full max-w-[210mm]" />
    </div>
  )
}

interface ExamGateProps {
  examId: string
  children: (detail: ExamDetail) => ReactNode
}

/** Tải đề cho cả ba màn hình (xem, chấm, kết quả), lo phần đang tải và báo lỗi. */
export function ExamGate({ examId, children }: ExamGateProps) {
  const { data, error, isPending, isFetching, refetch } = useQuery(examQuery(examId))
  if (isPending) return <ExamSkeleton />
  if (data) return children(data)
  const isMissing = error instanceof ApiError && error.status === 404
  return (
    <>
      <ErrorState
        error={error}
        title={isMissing ? 'Không có đề này' : 'Chưa tải được đề'}
        {...(isMissing ? {} : { onRetry: () => void refetch(), retrying: isFetching })}
      />
      <p className="text-center">
        <Link to="/" className="font-semibold underline underline-offset-4">
          Về trang Tổng quan
        </Link>
      </p>
    </>
  )
}
