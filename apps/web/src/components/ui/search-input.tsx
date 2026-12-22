import { cn } from 'cn'
import { Search } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Input } from './input'

/** Ô tìm có kính lúp; cần `aria-label` vì không có nhãn hiện. */
export function SearchInput({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <div className={cn('relative', className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-[1.125rem] -translate-y-1/2 text-ink-soft"
        aria-hidden
      />
      <Input type="search" className="pl-10" {...props} />
    </div>
  )
}
