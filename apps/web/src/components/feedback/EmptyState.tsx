import { cn } from 'cn'
import type { ReactNode } from 'react'
import { Illustration, type IllustrationName } from './illustrations'

interface EmptyStateProps {
  illustration?: IllustrationName
  title: string
  description?: string
  /** Việc nên làm tiếp: thường là một nút. */
  action?: ReactNode
  className?: string
}

export function EmptyState({
  illustration = 'sheet',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-10 text-center', className)}>
      <Illustration name={illustration} />
      <p className="mt-5 text-lg font-semibold text-balance">{title}</p>
      {description && (
        <p className="mt-1 max-w-[46ch] text-sm text-pretty text-ink-soft">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
