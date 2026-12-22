import { cn } from 'cn'
import type { ReactNode } from 'react'

/** Một dòng điền sẵn trên phiếu in: nhãn in, phần điền viết tay trên dòng chấm. */
export function FilledField({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <dt className="shrink-0 text-sm">{label}</dt>
      <dd className="min-w-0 flex-1 border-b-[1.5px] border-dotted border-rule-strong pl-1 font-remark text-lg text-pen-blue">
        {children}
      </dd>
    </div>
  )
}

/**
 * Lời gia sư viết tay trên giấy ô li: mỗi dòng cao đúng một ô lớn (32 px) và chân chữ nằm trên dòng kẻ,
 * nên đệm trên là một ô lớn cộng một ô nhỏ.
 */
export function HandwrittenNote({ children }: { children: ReactNode }) {
  return (
    <div className="bg-grid-paper relative overflow-hidden rounded-sheet border border-rule pt-10 pr-3 pb-6 pl-11 sm:pr-8 sm:pl-19">
      <span aria-hidden className="absolute inset-y-0 left-8 w-px bg-margin-red sm:left-16" />
      <div className="font-remark text-[1.0625rem] leading-8 whitespace-pre-line text-pen-blue sm:text-lg sm:leading-8">
        {children}
      </div>
    </div>
  )
}
