import { cn } from 'cn'
import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: ReactNode
  /** Đơn vị hoặc giải thích ngắn, đặt cạnh số. */
  note?: string | undefined
}

/** Một ô trong `StatStrip`. */
export function StatCard({ label, value, note }: StatCardProps) {
  return (
    <div className="flex flex-col justify-between gap-2 p-4 sm:p-5">
      <dt className="text-sm text-pretty text-ink-soft">{label}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-3xl font-bold tabular-nums">{value}</span>
        {note && <span className="text-sm text-ink-soft">{note}</span>}
      </dd>
    </div>
  )
}

/** Các số liệu nằm chung một tờ, ngăn bằng đường kẻ như bảng điểm trong sổ, không tách thành thẻ rời. */
export function StatStrip({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-px overflow-hidden rounded-sheet border border-rule bg-rule shadow-sheet lg:grid-cols-4 [&>div]:bg-sheet',
        className,
      )}
    >
      {children}
    </dl>
  )
}
