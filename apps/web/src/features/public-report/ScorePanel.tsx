import type { PublicReport } from '@dvs/shared'
import { cn } from 'cn'
import { type Accuracy, accuracyOf, type Trend } from './describe'

/** Mũi tên bút đỏ vẽ tay, dốc theo hướng thay đổi. */
const ARROWS: Readonly<Record<Trend, readonly string[]>> = {
  up: ['M4 41c16 1 33-9 51-31', 'M37 9.5c7 .6 12 .5 18.5 .2', 'M55 10c.3 7-.2 12-1.5 18'],
  flat: ['M4 27c17-3 34-3 54-1', 'M46 14c4 4.5 8 8.5 12.5 12', 'M58 26c-5 3-9 6.5-13 11'],
  down: ['M4 9c16 0 33 10 51 31', 'M54 22c.8 6 1.2 12 1 18.5', 'M55 40.5c-6-.4-12-.3-18 .5'],
}

const TREND_LABELS: Readonly<Record<Trend, string>> = {
  up: 'tăng lên',
  flat: 'giữ nguyên',
  down: 'giảm xuống',
}

/** Nét vẽ nối nhau: mũi tên trước, rồi khoanh điểm. */
const ARROW_DELAY_MS = 350
const CIRCLE_DELAY_MS = 850

function Arrow({ trend }: { trend: Trend }) {
  return (
    <svg
      viewBox="0 0 62 50"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="mb-4 w-11 shrink-0 min-[23.5rem]:w-13 sm:mb-7 sm:w-20"
    >
      {ARROWS[trend].map((path, index) => (
        <path
          key={path}
          d={path}
          pathLength={1}
          className="pen-stroke"
          style={{ animationDelay: `${ARROW_DELAY_MS + index * 150}ms` }}
        />
      ))}
    </svg>
  )
}

/** Vòng khoanh điểm bằng tay, hai đầu nét không khép khít. */
function Circled() {
  return (
    <svg
      viewBox="0 0 200 110"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      aria-hidden
      className="absolute -inset-x-4 -inset-y-2.5 h-[calc(100%+1.25rem)] w-[calc(100%+2rem)] sm:-inset-x-5 sm:w-[calc(100%+2.5rem)]"
    >
      <path
        d="M128 9C84 1 20 12 9 48c-9 34 34 54 92 53 60-1 95-23 92-54C190 17 142 5 96 11"
        pathLength={1}
        vectorEffect="non-scaling-stroke"
        className="pen-stroke [animation-duration:520ms]"
        style={{ animationDelay: `${CIRCLE_DELAY_MS}ms` }}
      />
    </svg>
  )
}

function Comparison({ accuracy: { start, end, trend } }: { accuracy: Accuracy }) {
  return (
    <>
      <p className="sr-only">
        Tỉ lệ làm đúng {TREND_LABELS[trend]}: đề đầu kỳ {start}%, đề cuối kỳ {end}%.
      </p>
      <div
        aria-hidden
        className="flex items-end justify-center gap-1 font-remark text-pen-red min-[23.5rem]:gap-2 tabular-nums sm:gap-6"
      >
        <div className="text-center">
          <p className="text-[2.125rem] leading-none sm:text-[2.75rem]">{start}%</p>
          <p className="mt-4 text-sm whitespace-nowrap text-ink-soft">đề đầu kỳ</p>
        </div>
        <Arrow trend={trend} />
        <div className="px-2 text-center min-[23.5rem]:px-3">
          <p className="relative text-[3rem] leading-none min-[23.5rem]:text-[3.5rem] sm:text-[4.5rem]">
            {end}%{trend !== 'down' && <Circled />}
          </p>
          <p className="mt-4 text-sm whitespace-nowrap text-ink-soft">đề cuối kỳ</p>
        </div>
      </div>
    </>
  )
}

/** Ô điểm của phiếu: số đề đã chấm và tỉ lệ đúng đầu kỳ, cuối kỳ. */
export function ScorePanel({ report }: { report: PublicReport }) {
  const accuracy = accuracyOf(report)
  return (
    <section
      aria-label="Kết quả trong kỳ"
      className="grid rounded-sheet border-[1.5px] border-ink bg-grid-paper sm:grid-cols-[minmax(0,1fr)_10.5rem]"
    >
      <div className="min-w-0 px-4 pt-4 pb-5">
        <h2 className="font-semibold">Tỉ lệ làm đúng</h2>
        <div className="mt-6">
          {accuracy ? (
            <Comparison accuracy={accuracy} />
          ) : (
            <p className="mx-auto max-w-[34ch] pb-3 text-center text-pretty text-ink-soft">
              Kỳ này mới có một đề được chấm. Thêm một đề nữa là so sánh được.
            </p>
          )}
        </div>
      </div>
      <div
        className={cn(
          'flex border-ink px-4 py-3.5 max-sm:items-center max-sm:justify-between max-sm:border-t-[1.5px]',
          'sm:flex-col sm:border-l-[1.5px] sm:pt-4 sm:pb-5',
        )}
      >
        <h2 className="font-semibold">Số đề đã chấm</h2>
        <p className="font-remark leading-none text-pen-red tabular-nums max-sm:text-[2.125rem] sm:m-auto sm:text-[4.5rem]">
          {report.examCount}
        </p>
      </div>
    </section>
  )
}
