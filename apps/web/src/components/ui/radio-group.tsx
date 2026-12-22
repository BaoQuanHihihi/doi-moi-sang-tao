import { cn } from 'cn'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

export function RadioGroup({
  className,
  ...props
}: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root className={cn('flex flex-wrap gap-2', className)} {...props} />
}

/** Lựa chọn dạng ô bấm: mục đang chọn được tô dạ quang vàng như khoanh đáp án. */
export function RadioChip({
  className,
  ...props
}: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        'inline-flex h-11 items-center gap-2 rounded-md border-[1.5px] border-rule-strong bg-sheet px-4 text-sm font-medium text-ink transition-colors hover:border-ink data-[state=checked]:border-ink data-[state=checked]:bg-marker data-[state=checked]:font-semibold data-[state=checked]:text-[#1b2a41] dark:data-[state=checked]:border-marker [&_svg]:size-[1.125rem]',
        className,
      )}
      {...props}
    />
  )
}
