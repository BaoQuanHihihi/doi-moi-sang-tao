import { RESULT_STATUS_LABELS, type ResultStatus } from '@dvs/shared'
import { cn } from 'cn'

/** Nét bút chấm bài vẽ tay; `pathLength=1` để hiệu ứng vẽ nét không phụ thuộc độ dài đường. */
const STROKES: Readonly<Record<ResultStatus, { tone: string; paths: readonly string[] }>> = {
  correct: { tone: 'text-filled', paths: ['M5 18.5c2.6 1.9 5 5 6.8 8.3C15.5 18.5 20.5 10.5 28 5'] },
  wrong: {
    tone: 'text-pen-red',
    paths: ['M7 6.5c5.5 6 11.5 12.5 18.5 19', 'M25 5.5C18.5 11.5 11.5 18.5 6.5 26'],
  },
  skipped: { tone: 'text-ink-soft', paths: ['M6 17.5c6-2.2 13-2.6 20.5-1.5'] },
}

interface GradeMarkProps {
  status: ResultStatus
  /** Vẽ nét khi vừa chấm; ở trang kết quả thì đứng yên. */
  animated?: boolean
  /** Bỏ nhãn khi cạnh đó đã có chữ Đúng, Sai, Bỏ trống. */
  decorative?: boolean
  className?: string
}

/** Dấu chấm bài: tick xanh, gạch chéo đỏ, gạch ngang khi bỏ trống. */
export function GradeMark({
  status,
  animated = false,
  decorative = false,
  className,
}: GradeMarkProps) {
  const { tone, paths } = STROKES[status]
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-8 shrink-0', tone, className)}
      role="img"
      aria-label={RESULT_STATUS_LABELS[status]}
      aria-hidden={decorative || undefined}
    >
      {paths.map((path, index) => (
        <path
          key={path}
          d={path}
          pathLength={1}
          className={animated ? 'pen-stroke' : undefined}
          style={animated ? { animationDelay: `${index * 110}ms` } : undefined}
        />
      ))}
    </svg>
  )
}
