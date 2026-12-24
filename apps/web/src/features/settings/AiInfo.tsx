import { AI_MODE_LABELS } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { describeAiMode } from '@/components/AiModeBadge'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { healthQuery, usageQuery } from '@/lib/queries'

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 py-2.5">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="text-sm font-semibold tabular-nums">{children}</dd>
    </div>
  )
}

function UsageValue() {
  const { data, isPending } = useQuery(usageQuery)
  if (isPending) return <Skeleton className="h-5 w-24" />
  // Số lượt chỉ để tham khảo: không tải được thì nói vậy, không chặn cả mục.
  if (!data) return 'Chưa tải được'
  return data.limit === null
    ? `${data.used} lượt (không giới hạn)`
    : `${data.used}/${data.limit} lượt`
}

/** Thông tin chế độ AI, chỉ đọc (F16). */
export function AiInfo() {
  const { data, error, isPending, isFetching, refetch } = useQuery(healthQuery)
  if (isPending) {
    return (
      <div className="grid gap-3">
        <span role="status" className="sr-only">
          Đang tải chế độ AI
        </span>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
      </div>
    )
  }
  if (!data) {
    return (
      <ErrorState
        error={error}
        title="Chưa đọc được chế độ AI"
        onRetry={() => refetch()}
        retrying={isFetching}
        className="py-2"
      />
    )
  }
  const { ai } = data
  return (
    <>
      <p className="text-sm text-pretty">{describeAiMode(ai)}</p>
      <dl className="mt-3 divide-y divide-rule border-y border-rule">
        <InfoRow label="Chế độ đang chạy">{AI_MODE_LABELS[ai.mode]}</InfoRow>
        {ai.mode !== 'mock' && (
          <>
            <InfoRow label="Model soạn đề và phân tích">{ai.model}</InfoRow>
            <InfoRow label="Model cho việc nhẹ">{ai.fastModel}</InfoRow>
          </>
        )}
        <InfoRow label="Đã dùng trong một giờ qua">
          <UsageValue />
        </InfoRow>
      </dl>
      <p className="mt-3 text-sm text-pretty text-ink-soft">
        {ai.mode === 'mock'
          ? 'Muốn dùng AI thật: điền ANTHROPIC_API_KEY hoặc GEMINI_API_KEY vào file .env rồi khởi động lại máy chủ.'
          : 'Đổi chế độ trong file .env rồi khởi động lại máy chủ.'}
      </p>
    </>
  )
}
