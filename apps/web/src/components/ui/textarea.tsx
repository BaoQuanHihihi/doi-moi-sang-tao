import { cn } from 'cn'
import type { ComponentProps } from 'react'

/** Ô nhập nhiều dòng, tự cao theo nội dung ở trình duyệt hỗ trợ `field-sizing`. */
export function Textarea({ className, rows = 3, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      rows={rows}
      className={cn(
        'field-sizing-content max-h-80 min-h-20 w-full min-w-0 resize-y rounded-md border-[1.5px] border-input bg-sheet px-3 py-2.5 text-base text-ink transition-colors placeholder:text-ink-soft hover:border-ink aria-invalid:border-pen-red disabled:opacity-55',
        className,
      )}
      {...props}
    />
  )
}
