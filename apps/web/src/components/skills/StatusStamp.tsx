import { SKILL_STATUS_LABELS, type SkillStatus } from '@dvs/shared'
import { cn } from 'cn'

/** Mỗi trạng thái khác nhau cả về viền lẫn nền, để không chỉ phân biệt bằng màu. */
const STAMP_STYLES: Readonly<Record<SkillStatus, string>> = {
  untested: 'border-dashed border-rule-strong text-ink-soft',
  gap: 'border-gap bg-gap-wash text-gap',
  filling: 'border-filling border-dotted bg-filling-wash text-filling',
  filled: 'border-filled text-filled outline outline-1 outline-offset-2 outline-filled',
  solid:
    'border-mastered bg-mastered text-on-mastered outline outline-1 outline-offset-2 outline-mastered',
}

interface StatusStampProps {
  status: SkillStatus
  /** Đóng nghiêng như mộc thật; tắt ở nơi xếp nhiều dấu sát nhau. */
  tilted?: boolean
  size?: 'sm' | 'lg'
  className?: string
}

/** Dấu mộc trạng thái kỹ năng (F09). */
export function StatusStamp({ status, tilted = true, size = 'sm', className }: StatusStampProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-sm border-2 font-bold whitespace-nowrap',
        size === 'sm' ? 'h-7 px-2 text-xs' : 'h-10 px-3.5 text-base',
        tilted && status !== 'untested' && '-rotate-3',
        STAMP_STYLES[status],
        className,
      )}
    >
      {SKILL_STATUS_LABELS[status]}
    </span>
  )
}
