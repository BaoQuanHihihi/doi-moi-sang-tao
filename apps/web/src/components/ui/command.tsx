import { Command as CommandPrimitive } from 'cmdk'
import { cn } from 'cn'
import { Search } from 'lucide-react'
import type { ComponentProps } from 'react'

export function Command({ className, ...props }: ComponentProps<typeof CommandPrimitive>) {
  return <CommandPrimitive className={cn('flex w-full flex-col', className)} {...props} />
}

export function CommandInput({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div className="flex items-center gap-3 border-b border-rule pr-14 pl-4">
      <Search className="size-5 shrink-0 text-ink-soft" aria-hidden />
      <CommandPrimitive.Input
        className={cn(
          'h-14 w-full bg-transparent text-base outline-none placeholder:text-ink-soft',
          className,
        )}
        {...props}
      />
    </div>
  )
}

export function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      className={cn('max-h-80 overflow-y-auto overscroll-contain p-1.5', className)}
      {...props}
    />
  )
}

export function CommandEmpty(props: ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty className="px-4 py-8 text-center text-sm text-ink-soft" {...props} />
  )
}

export function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      className={cn(
        'flex min-h-13 cursor-pointer items-center gap-3 rounded-sm px-3 py-1.5 text-base data-[selected=true]:bg-paper-deep',
        className,
      )}
      {...props}
    />
  )
}
