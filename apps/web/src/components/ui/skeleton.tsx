import { cn } from 'cn'
import type { ComponentProps } from 'react'

/** Khối chờ; ghép nhiều khối theo đúng hình dạng nội dung thật. */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-sm bg-paper-deep', className)}
      {...props}
    />
  )
}
