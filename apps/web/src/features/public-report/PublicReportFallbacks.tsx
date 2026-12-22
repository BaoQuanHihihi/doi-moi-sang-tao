import { type ErrorComponentProps, useRouter } from '@tanstack/react-router'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Illustration } from '@/components/feedback/illustrations'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/lib/errors'
import { Slip } from './Slip'

export function PublicReportPending() {
  return (
    <Slip>
      <span role="status" className="sr-only">
        Đang mở phiếu liên lạc
      </span>
      <Skeleton className="mx-auto h-11 w-64" />
      <Skeleton className="mt-8 h-7" />
      <Skeleton className="mt-3 h-7" />
      <Skeleton className="mt-8 h-48" />
      <Skeleton className="mt-9 h-72" />
    </Slip>
  )
}

/** Mã sai hoặc đã thu hồi: máy chủ trả 4xx như nhau, không tiết lộ là trường hợp nào. */
const isGone = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429

/** Liên kết không còn mở được: phụ huynh chỉ có một việc cần làm là nhắn gia sư. */
export function PublicReportError({ error }: ErrorComponentProps) {
  const router = useRouter()
  if (!isGone(error)) {
    return (
      <Slip>
        <ErrorState
          error={error}
          title="Chưa mở được phiếu liên lạc"
          onRetry={() => void router.invalidate()}
        />
      </Slip>
    )
  }
  return (
    <Slip>
      <div className="flex flex-col items-center py-4 text-center">
        <Illustration name="torn" />
        <h1 className="mt-6 text-2xl font-bold text-balance">Phiếu liên lạc này không mở được</h1>
        <p className="mt-3 max-w-[42ch] text-pretty">
          Gia sư có thể đã thu hồi liên kết, hoặc liên kết bị thiếu vài ký tự khi sao chép.
        </p>
        <p className="mt-6 max-w-[30ch] font-remark text-lg text-pretty text-pen-blue">
          Anh chị nhắn gia sư gửi lại liên kết mới giúp nhé.
        </p>
      </div>
    </Slip>
  )
}
