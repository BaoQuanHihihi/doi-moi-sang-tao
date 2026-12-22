import { type Analysis, FIT_LABELS, type Grading } from '@dvs/shared'
import { MathText } from '@/components/math/MathText'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDuration, formatPercent, formatShortDate } from '@/lib/format'
import type { Review } from './review'

interface ScoreSheetProps {
  review: Review
  grading: Grading
  analysis: Analysis | null
  isAnalyzing: boolean
}

function Remark({ analysis, isAnalyzing }: Pick<ScoreSheetProps, 'analysis' | 'isAnalyzing'>) {
  if (isAnalyzing) {
    return (
      <div className="mt-3 grid gap-2.5">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    )
  }
  if (!analysis) {
    return (
      <p className="mt-2 text-pretty text-ink-soft">
        Chưa có nhận xét. Bấm "Phân tích lại" để AI đọc kết quả chấm.
      </p>
    )
  }
  return (
    <p className="mt-2 max-w-[70ch] text-pretty">
      <MathText>{analysis.overview}</MathText>
    </p>
  )
}

/** Khung "Điểm | Nhận xét" như đầu tờ giấy kiểm tra: điểm bút đỏ bên trái, nhận xét bên phải. */
export function ScoreSheet({ review, grading, analysis, isAnalyzing }: ScoreSheetProps) {
  const { correct, total } = review
  const facts = [
    { term: 'Độ vừa sức', value: FIT_LABELS[grading.fit] },
    { term: 'Ngày chấm', value: formatShortDate(grading.gradedAt) },
    { term: 'Thời gian chấm', value: formatDuration(grading.durationSec) },
  ]
  return (
    <section
      aria-label="Điểm và nhận xét"
      className="rounded-sheet border-[1.5px] border-ink bg-sheet shadow-sheet"
    >
      <div className="grid sm:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="border-ink bg-grid-paper px-5 py-4 max-sm:border-b-[1.5px] sm:border-r-[1.5px]">
          <h2 className="font-semibold">Điểm</h2>
          <p className="mt-3 text-center font-remark text-pen-red">
            <span className="text-[4.25rem] leading-none tabular-nums">
              {correct}
              <span className="text-[2.5rem]">/{total}</span>
            </span>
            <span className="mt-2 block text-lg">đúng {formatPercent(correct / total)}</span>
          </p>
        </div>
        <div className="px-5 py-4" aria-live="polite" aria-busy={isAnalyzing}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="font-semibold">Nhận xét</h2>
            <p className="text-sm text-ink-soft">AI viết từ kết quả và ghi chú của bạn</p>
          </div>
          <Remark analysis={analysis} isAnalyzing={isAnalyzing} />
        </div>
      </div>
      <dl className="grid grid-cols-3 divide-x divide-rule border-t-[1.5px] border-ink">
        {facts.map(({ term, value }) => (
          <div key={term} className="px-3 py-3 sm:px-5">
            <dt className="text-sm text-ink-soft">{term}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
