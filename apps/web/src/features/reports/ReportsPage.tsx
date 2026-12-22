import type { Report } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { useBlocker } from '@tanstack/react-router'
import { useState } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { studentReportsQuery } from '@/lib/queries'
import { FiguresSheet } from './FiguresSheet'
import { PeriodForm } from './PeriodForm'
import { ReportEditor } from './ReportEditor'
import { ReportHistory } from './ReportHistory'
import { changesOf, draftOf, type ReportDraft } from './reportDraft'
import { useCreateReport } from './useReportActions'

const LEAVE_WARNING = 'Báo cáo có phần sửa chưa lưu. Rời trang và bỏ phần đó?'

const COLUMNS = 'grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]'

function ReportsSkeleton() {
  return (
    <div className={COLUMNS}>
      <span role="status" className="sr-only">
        Đang tải báo cáo
      </span>
      <Skeleton className="h-96" />
      <Skeleton className="h-80" />
    </div>
  )
}

function OpenReport({
  reports,
  report,
  onOpen,
}: {
  reports: readonly Report[]
  report: Report
  onOpen: (id: string) => void
}) {
  // Giữ bản nháp theo từng báo cáo: mở báo cáo khác rồi quay lại vẫn còn chữ đang sửa.
  const [drafts, setDrafts] = useState<Readonly<Record<string, ReportDraft>>>({})
  const setDraft = (draft: ReportDraft) => setDrafts((all) => ({ ...all, [report.id]: draft }))
  const isDirty = reports.some((item) => {
    const draft = drafts[item.id]
    return draft !== undefined && changesOf(item, draft) !== null
  })
  useBlocker({
    shouldBlockFn: () => isDirty && !window.confirm(LEAVE_WARNING),
    enableBeforeUnload: () => isDirty,
  })
  return (
    <div className={COLUMNS}>
      <div className="grid min-w-0 gap-6">
        <ReportEditor
          key={report.id}
          report={report}
          draft={drafts[report.id] ?? draftOf(report)}
          onDraftChange={setDraft}
          onDiscard={() => setDraft(draftOf(report))}
        />
      </div>
      <div className="grid min-w-0 gap-6">
        <FiguresSheet summary={report.summary} />
        <ReportHistory reports={reports} openId={report.id} onOpen={onOpen} />
      </div>
    </div>
  )
}

/** Tab Báo cáo phụ huynh (F10). */
export function ReportsPage({ studentId }: { studentId: string }) {
  const { data, error, isPending, isFetching, refetch } = useQuery(studentReportsQuery(studentId))
  const create = useCreateReport(studentId)
  const [openId, setOpenId] = useState<string | null>(null)
  const report = data?.find(({ id }) => id === openId) ?? data?.[0]
  return (
    <div className="grid gap-6">
      <PeriodForm
        isSecondary={report !== undefined}
        pending={create.isPending}
        error={create.error}
        onEdit={create.reset}
        onCreate={(period) => create.mutate(period, { onSuccess: ({ id }) => setOpenId(id) })}
      />
      {isPending ? (
        <ReportsSkeleton />
      ) : !data ? (
        <ErrorState
          error={error}
          title="Chưa tải được báo cáo"
          onRetry={() => refetch()}
          retrying={isFetching}
          className="rounded-sheet border border-rule bg-sheet"
        />
      ) : report ? (
        <OpenReport reports={data} report={report} onOpen={setOpenId} />
      ) : (
        <EmptyState
          illustration="sheet"
          title="Chưa có báo cáo nào"
          description="Bấm “Tạo báo cáo”: số liệu lấy từ các đề đã chấm trong kỳ, AI viết thành một tin nhắn ngắn để bạn sửa rồi gửi phụ huynh."
          className="rounded-sheet border border-rule bg-sheet"
        />
      )}
    </div>
  )
}
