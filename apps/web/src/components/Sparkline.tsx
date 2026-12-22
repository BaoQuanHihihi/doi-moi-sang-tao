import { cn } from 'cn'

const WIDTH = 120
const HEIGHT = 40
const PADDING = 5

interface SparklineProps {
  /** Tỉ lệ trong [0, 1], cũ → mới. */
  values: readonly number[]
  /** Câu mô tả cho trình đọc màn hình. */
  label: string
  className?: string
}

/** Đường tỉ lệ đúng thu nhỏ, thang cố định 0–100% để so được giữa các em. Điểm cuối là đề gần nhất. */
export function Sparkline({ values, label, className }: SparklineProps) {
  const span = Math.max(1, values.length - 1)
  const points = values.map((value, index) => ({
    // Chỉ có một đề thì chấm nằm ở mép phải, như điểm cuối của mọi đường khác.
    x: PADDING + (values.length === 1 ? 1 : index / span) * (WIDTH - 2 * PADDING),
    y: HEIGHT - PADDING - value * (HEIGHT - 2 * PADDING),
  }))
  const last = points.at(-1)
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={label}
      className={cn('h-10 w-30 overflow-visible text-ink', className)}
      fill="none"
    >
      <polyline
        points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {last && (
        <circle
          cx={last.x}
          cy={last.y}
          r="4.5"
          fill="currentColor"
          stroke="var(--sheet)"
          strokeWidth="2"
        />
      )}
    </svg>
  )
}
