import { type ReactNode, useId } from 'react'

interface SettingsSectionProps {
  title: string
  description: string
  children: ReactNode
}

/** Một mục cài đặt: tên và giải thích bên trái, nội dung bên phải (xếp dọc trên điện thoại). */
export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className="grid gap-x-10 gap-y-4 px-5 py-7 sm:px-7 lg:grid-cols-[17rem_1fr]"
    >
      <div>
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        <p className="mt-1 text-sm text-pretty text-ink-soft">{description}</p>
      </div>
      <div className="min-w-0 max-w-xl">{children}</div>
    </section>
  )
}
