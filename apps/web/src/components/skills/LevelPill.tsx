import { LEVEL_LABELS, type Level } from '@dvs/shared'
import { cn } from 'cn'

const LEVEL_RANK: Readonly<Record<Level, number>> = { easy: 1, medium: 2, hard: 3 }
const BAR_HEIGHTS = ['h-1.5', 'h-2.5', 'h-3.5'] as const

/** Mức độ câu hỏi: cột vạch tăng dần. Không dùng màu cam/xanh vì hai màu đó dành cho trạng thái kỹ năng. */
export function LevelPill({ level, className }: { level: Level; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-sm bg-paper-deep px-2 text-xs font-semibold text-ink',
        className,
      )}
    >
      <span className="flex items-end gap-0.5" aria-hidden>
        {BAR_HEIGHTS.map((height, index) => (
          <span
            key={height}
            className={cn(
              'w-1 rounded-[1px]',
              height,
              index < LEVEL_RANK[level] ? 'bg-ink' : 'bg-rule-strong/45',
            )}
          />
        ))}
      </span>
      {LEVEL_LABELS[level]}
    </span>
  )
}
