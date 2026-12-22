import { cn } from 'cn'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { messageOf } from '@/lib/errors'
import { Illustration } from './illustrations'

interface ErrorStateProps {
  error: unknown
  /** Ví dụ "Chưa tải được danh sách học sinh". */
  title?: string
  onRetry?: () => void
  retrying?: boolean
  className?: string
}

/** Lỗi thay cho cả một khối nội dung: nói chuyện gì xảy ra và cho thử lại ngay tại chỗ. */
export function ErrorState({
  error,
  title = 'Chưa tải được trang này',
  onRetry,
  retrying,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center px-6 py-10 text-center', className)}
    >
      <Illustration name="torn" />
      <p className="mt-5 text-lg font-semibold">{title}</p>
      <p className="mt-1 max-w-[46ch] text-sm text-pretty text-ink-soft">{messageOf(error)}</p>
      {onRetry && (
        <Button variant="outline" className="mt-5" onClick={onRetry} pending={retrying ?? false}>
          {!retrying && <RotateCcw aria-hidden />}
          Thử lại
        </Button>
      )}
    </div>
  )
}
