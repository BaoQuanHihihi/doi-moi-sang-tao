import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  /** Nút hành động của trang, nằm bên phải (dưới tiêu đề trên điện thoại). */
  actions?: ReactNode
}

/** Tiêu đề trang (h1 duy nhất) với nét dạ quang vẽ tay. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-balance sm:text-3xl">
          <span className="highlight-stroke">{title}</span>
        </h1>
        {description && (
          <p className="mt-2 max-w-[68ch] text-base text-pretty text-ink-soft">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
