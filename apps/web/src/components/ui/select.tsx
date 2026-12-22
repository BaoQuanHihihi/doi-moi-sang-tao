import { cn } from 'cn'
import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'

/** Danh sách chọn của trình duyệt: điện thoại mở bánh xe chọn quen tay, gõ chữ để nhảy tới mục. */
export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <span className="relative block">
      <select
        className={cn(
          'h-11 w-full min-w-0 cursor-pointer appearance-none truncate rounded-md border-[1.5px] border-input bg-sheet pr-10 pl-3 text-base text-ink transition-colors hover:border-ink aria-invalid:border-pen-red disabled:opacity-55',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-ink-soft"
        aria-hidden
      />
    </span>
  )
}
