import { cn } from 'cn'
import { Switch as SwitchPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'inline-flex h-7 w-12 shrink-0 items-center rounded-full border-[1.5px] border-rule-strong bg-paper-deep px-0.5 transition-colors hover:border-ink data-[state=checked]:border-ink data-[state=checked]:bg-marker dark:data-[state=checked]:border-marker',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="size-5 rounded-full bg-ink transition-transform duration-150 data-[state=checked]:translate-x-5 dark:data-[state=checked]:bg-[#14171f]" />
    </SwitchPrimitive.Root>
  )
}
