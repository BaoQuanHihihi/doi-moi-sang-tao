import { cn } from 'cn'
import { Check, Minus } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

/** Ô đánh dấu; `checked="indeterminate"` khi mới chọn một phần. Vùng chạm do nhãn bao quanh lo. */
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        'group grid size-6 shrink-0 place-items-center rounded-sm border-[1.5px] border-rule-strong bg-sheet text-[#1b2a41] transition-colors hover:border-ink data-[state=checked]:border-ink data-[state=checked]:bg-marker data-[state=indeterminate]:border-ink data-[state=indeterminate]:bg-marker dark:data-[state=checked]:border-marker dark:data-[state=indeterminate]:border-marker',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator>
        <Check
          className="size-[1.125rem] group-data-[state=indeterminate]:hidden"
          strokeWidth={3}
          aria-hidden
        />
        <Minus
          className="size-[1.125rem] group-data-[state=checked]:hidden"
          strokeWidth={3}
          aria-hidden
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
