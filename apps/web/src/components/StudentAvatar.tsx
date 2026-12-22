import { cn } from 'cn'
import { initialOf } from '@/lib/format'

interface StudentAvatarProps {
  name: string
  color: string
  className?: string
}

/** Chấm tròn màu của học sinh. Màu do máy chủ sinh, đủ sáng để đặt chữ mực đậm lên. */
export function StudentAvatar({ name, color, className }: StudentAvatarProps) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: color }}
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-full text-base font-bold text-[#14171f]',
        className,
      )}
    >
      {initialOf(name)}
    </span>
  )
}
