import type { Report } from '@dvs/shared'
import { cn } from 'cn'
import { Sheet } from '@/components/Sheet'
import { formatPercent, formatShortDate } from '@/lib/format'
import { type ShareState, shareStateOf } from './reportDraft'

const SHARE_LABELS: Readonly<Record<ShareState, string>> = {
  private: 'Chưa chia sẻ',
  shared: 'Đang chia sẻ',
  revoked: 'Đã thu hồi',
}

const trendText = ({ summary: { accuracyStart, accuracyEnd } }: Report) =>
  accuracyStart === null || accuracyEnd === null
    ? ''
    : `, đúng ${formatPercent(accuracyStart)} rồi ${formatPercent(accuracyEnd)}`

interface ReportHistoryProps {
  reports: readonly Report[]
  openId: string
  onOpen: (id: string) => void
}

/** Các báo cáo đã tạo, mới nhất trước, ngày ghi ngoài lề; bấm để mở lại. */
export function ReportHistory({ reports, openId, onOpen }: ReportHistoryProps) {
  return (
    <Sheet
      title="Báo cáo đã tạo"
      aside={<span className="text-sm text-ink-soft">{reports.length} báo cáo</span>}
    >
      <ul className="divide-y divide-rule">
        {reports.map((report) => {
          const isOpen = report.id === openId
          const state = shareStateOf(report)
          return (
            <li key={report.id}>
              <button
                type="button"
                aria-current={isOpen || undefined}
                onClick={() => onOpen(report.id)}
                className={cn(
                  'grid w-full grid-cols-[4.25rem_minmax(0,1fr)] text-left outline-offset-[-3px]',
                  isOpen ? 'bg-marker/20 dark:bg-marker/10' : 'hover:bg-paper-deep/60',
                )}
              >
                <span className="border-r border-margin-red py-3.5 pr-3 text-right text-sm font-medium text-ink-soft tabular-nums">
                  {formatShortDate(report.createdAt)}
                </span>
                <span className="py-3.5 pr-5 pl-4">
                  <span className="block font-semibold tabular-nums">
                    {formatShortDate(report.periodStart)} đến {formatShortDate(report.periodEnd)}
                  </span>
                  <span className="block text-sm text-ink-soft">
                    {report.summary.examCount} đề{trendText(report)}
                  </span>
                  <span
                    className={cn(
                      'block text-sm font-medium',
                      state === 'shared' ? 'text-filled' : 'text-ink-soft',
                    )}
                  >
                    {SHARE_LABELS[state]}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}
