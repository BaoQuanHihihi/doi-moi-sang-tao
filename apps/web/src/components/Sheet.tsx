import { cn } from 'cn'
import { type ReactNode, useId } from 'react'

interface SheetProps {
  title: string
  /** Số lượng hoặc liên kết ở góc phải tiêu đề. */
  aside?: ReactNode
  className?: string
  children: ReactNode
}

/** Một tờ giấy có tiêu đề: khối nội dung cơ bản của mọi trang. */
export function Sheet({ title, aside, className, children }: SheetProps) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className={cn('rounded-sheet border border-rule bg-sheet shadow-sheet', className)}
    >
      <header className="flex min-h-14 items-center justify-between gap-4 border-b border-rule px-5 py-3">
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        {aside}
      </header>
      {children}
    </section>
  )
}
