import { RESULT_STATUS_LABELS } from '@dvs/shared'
import { cn } from 'cn'
import { Check, ScanText } from 'lucide-react'
import { MathText } from '@/components/math/MathText'
import { Button } from '@/components/ui/button'
import { formatPercent } from '@/lib/format'
import { isUnsure, needsReview, type Suggestion } from './photoSuggestions'

interface SuggestionNoteProps {
  suggestion: Suggestion
  onConfirm: () => void
}

/** Lời AI trên một thẻ chấm (F14). Đọc không chắc thì tô dạ quang và mời gia sư xác nhận. */
export function SuggestionNote({ suggestion, onConfirm }: SuggestionNoteProps) {
  const { confidence, wrongStep, reason, grade, isReviewed } = suggestion
  const isWaiting = needsReview(suggestion)
  return (
    <div
      className={cn(
        'rounded-sm border px-3 py-2.5 text-sm',
        isWaiting ? 'border-marker bg-marker/25 dark:bg-marker/10' : 'border-rule bg-paper-deep/60',
      )}
    >
      <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
        <span className="flex items-center gap-1.5 font-semibold">
          <ScanText className="size-[1.125rem]" aria-hidden />
          AI đề xuất: {grade.status && RESULT_STATUS_LABELS[grade.status]}
        </span>
        <span className="tabular-nums">Độ tin cậy {formatPercent(confidence)}</span>
        {isReviewed && <span className="text-ink-soft">Bạn đã xem lại</span>}
      </p>
      {isUnsure(suggestion) && !isReviewed && (
        <p className="mt-1 font-semibold">Cần xem lại: AI đọc chưa chắc câu này.</p>
      )}
      {wrongStep && (
        <p className="mt-1 text-pretty">
          <MathText>{wrongStep}</MathText>
        </p>
      )}
      {reason && (
        <p className="mt-1 text-pretty">
          <MathText>{reason}</MathText>
        </p>
      )}
      {isWaiting && (
        <Button variant="outline" size="sm" className="mt-2" onClick={onConfirm}>
          <Check aria-hidden />
          Đã xem, giữ kết quả này
        </Button>
      )}
    </div>
  )
}
