import { cn } from 'cn'
import type { ComponentProps } from 'react'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-11 w-full min-w-0 rounded-md border-[1.5px] border-input bg-sheet px-3 text-base text-ink transition-colors placeholder:text-ink-soft hover:border-ink aria-invalid:border-pen-red read-only:border-rule read-only:bg-paper-deep disabled:opacity-55',
        className,
      )}
      {...props}
    />
  )
}
