import type { Question } from '@dvs/shared'
import { cn } from 'cn'
import { Check, History, TriangleAlert } from 'lucide-react'
import { MathText } from '@/components/math/MathText'
import { Button } from '@/components/ui/button'

const MARKS = {
  match: { icon: Check, label: 'Đáp án khớp với bài giải của AI', tone: 'text-filled' },
  mismatch: { icon: TriangleAlert, label: 'Đáp án lệch với bài giải của AI', tone: 'text-gap' },
  stale: {
    icon: History,
    label: 'Kết quả kiểm tra đã cũ vì câu vừa được sửa',
    tone: 'text-ink-soft',
  },
} as const

/** Dấu kiểm tra chéo ghi ở lề trang đề, như dấu gia sư ghi tay. Không in ra. */
export function VerifyMark({ question }: { question: Question }) {
  if (question.verifyStatus === 'none') return null
  const { icon: Icon, label, tone } = MARKS[question.verifyStatus]
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn(
        'float-right ml-2 grid size-7 place-items-center sm:absolute sm:top-0 sm:-left-11 sm:float-none sm:ml-0 print:hidden',
        tone,
      )}
    >
      <Icon className="size-5" strokeWidth={2.75} aria-hidden />
    </span>
  )
}

interface VerifyNoteProps {
  question: Question
  /** Các bước giải của AI, chỉ có ngay sau khi kiểm tra. */
  work?: string | null | undefined
  onEdit?: () => void
}

/** Ghi chú dưới câu bị lệch hoặc đã cũ, để gia sư tự đối chiếu. */
export function VerifyNote({ question, work, onEdit }: VerifyNoteProps) {
  const { verifyStatus, verifyAiAnswer, answer } = question
  if (verifyStatus === 'stale') {
    return (
      <p className="mt-2 font-sans text-sm text-ink-soft print:hidden">
        Kết quả kiểm tra đã cũ vì câu vừa được sửa. Bấm "Kiểm tra đáp án" để kiểm tra lại.
      </p>
    )
  }
  if (verifyStatus !== 'mismatch') return null
  return (
    <div className="mt-2 rounded-sm bg-gap-wash px-3 py-2.5 font-sans text-sm text-ink print:hidden">
      <p>
        <strong className="font-semibold text-gap">Lệch đáp án.</strong> AI giải ra{' '}
        <strong className="font-semibold">
          <MathText>{verifyAiAnswer ?? 'kết quả khác'}</MathText>
        </strong>
        , đề đang ghi{' '}
        <strong className="font-semibold">
          <MathText>{answer}</MathText>
        </strong>
        . Hãy tự giải lại câu này trước khi giao.
      </p>
      {work && (
        <details className="relative z-10 mt-1.5">
          <summary className="cursor-pointer font-medium underline underline-offset-4">
            Xem cách AI giải
          </summary>
          <p className="mt-1">
            <MathText>{work}</MathText>
          </p>
        </details>
      )}
      {onEdit && (
        <Button variant="outline" size="sm" className="relative z-10 mt-2" onClick={onEdit}>
          Sửa câu này
        </Button>
      )}
    </div>
  )
}
