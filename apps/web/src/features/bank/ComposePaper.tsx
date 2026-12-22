import { useDroppable } from '@dnd-kit/react'
import { estimateMinutes, mixOfQuestions } from '@dvs/core'
import {
  type BankItem,
  EXAM_MAX_QUESTIONS,
  EXAM_MIN_QUESTIONS,
  LEVEL_LABELS,
  LevelSchema,
} from '@dvs/shared'
import { cn } from 'cn'
import { FileCheck } from 'lucide-react'
import { Fragment, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { DragLabel } from '@/lib/dnd'
import { type ComposeDraft, missingStep, removeItem, suggestedTitle } from './composeDraft'
import { BANK_TYPE, PAPER_ID } from './drag'
import { PaperHead } from './PaperHead'
import { PickedQuestion } from './PickedQuestion'

/** Tờ đề nhường chỗ cho các câu nằm trên nó (mức bình thường là 2). */
const PAPER_PRIORITY = 1
const PAPER_LABEL: DragLabel = { label: 'cuối đề' }

/** Vạch cho biết câu đang kéo sẽ nằm vào đâu. */
function DropLine() {
  return <li aria-hidden className="mx-2 h-1.5 rounded-full bg-marker" />
}

/** Dòng chấm chờ sẵn: đề cần ít nhất ba câu. */
function BlankLines({ from }: { from: number }) {
  const numbers = Array.from(
    { length: Math.max(0, EXAM_MIN_QUESTIONS - from) },
    (_, index) => from + index + 1,
  )
  return numbers.map((number) => (
    <li key={`trong-${number}`} aria-hidden className="py-2 pr-3 pl-11 text-ink-soft">
      <span className="flex items-baseline gap-2">
        Câu {number}.
        <span className="flex-1 border-b border-dotted border-rule-strong" />
      </span>
      <span className="mt-6 block border-b border-dotted border-rule-strong" />
    </li>
  ))
}

/** "3 dễ, 2 trung bình" */
function levelSummary(items: readonly BankItem[]): string {
  return LevelSchema.options
    .flatMap((level) => {
      const count = items.filter((item) => item.level === level).length
      return count > 0 ? [`${count} ${LEVEL_LABELS[level].toLowerCase()}`] : []
    })
    .join(', ')
}

interface ComposePaperProps {
  draft: ComposeDraft
  onChange: (draft: ComposeDraft) => void
  /** Chỗ câu đang kéo sẽ chèn vào. */
  dropIndex: number | null
  isSaving: boolean
  onSave: () => void
  className?: string
}

/** Tờ đề đang ghép (F11): chỗ thả câu, đổi thứ tự, đặt tên, chọn học sinh, lưu. */
export function ComposePaper({
  draft,
  onChange,
  dropIndex,
  isSaving,
  onSave,
  className,
}: ComposePaperProps) {
  const { items } = draft
  const listRef = useRef<HTMLOListElement>(null)
  const { ref } = useDroppable({
    id: PAPER_ID,
    accept: BANK_TYPE,
    collisionPriority: PAPER_PRIORITY,
    data: PAPER_LABEL,
  })
  const missing = missingStep(draft)

  const remove = (item: BankItem, index: number) => {
    onChange({ ...draft, items: removeItem(items, item.id) })
    // Nút vừa bấm mất theo câu: đưa focus tới nút cùng chỗ của câu kế tiếp.
    requestAnimationFrame(() => {
      const buttons = listRef.current?.querySelectorAll<HTMLElement>('li > button:last-of-type')
      const next = buttons?.[Math.min(index, buttons.length - 1)]
      ;(next ?? listRef.current)?.focus({ preventScroll: true })
    })
  }

  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div
        ref={ref}
        inert={isSaving}
        className={cn(
          'light-paper exam-paper min-h-0 flex-1 overflow-y-auto rounded-sheet max-lg:overscroll-contain border border-rule px-3 pt-3 pb-6 text-base shadow-sheet sm:px-5',
          dropIndex !== null && 'border-ink ring-1 ring-ink',
        )}
      >
        <PaperHead
          studentId={draft.studentId}
          onStudentChange={(studentId) => onChange({ ...draft, studentId })}
          title={draft.title}
          suggestedTitle={suggestedTitle(items)}
          onTitleChange={(title) => onChange({ ...draft, title })}
        />
        <ol ref={listRef} tabIndex={-1} aria-label="Các câu trong đề" className="mt-3 outline-none">
          {items.map((item, index) => (
            <Fragment key={item.id}>
              {dropIndex === index && <DropLine />}
              <PickedQuestion item={item} index={index} onRemove={() => remove(item, index)} />
            </Fragment>
          ))}
          {dropIndex === items.length && <DropLine />}
          <BlankLines from={items.length} />
        </ol>
        {items.length === 0 && (
          <p className="mt-4 px-3 text-center font-sans text-sm text-pretty text-ink-soft">
            <span className="max-lg:hidden">Kéo câu hỏi vào đây, hoặc bấm Thêm ở từng câu. </span>
            <span className="lg:hidden">Bấm Thêm ở từng câu để đưa vào đề. </span>
            Đề có từ {EXAM_MIN_QUESTIONS} đến {EXAM_MAX_QUESTIONS} câu.
          </p>
        )}
      </div>
      <footer className="flex items-center justify-between gap-4 pt-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="min-w-0 text-sm" aria-live="polite">
          <p className="font-semibold tabular-nums">
            {items.length} câu
            {items.length > 0 && `, khoảng ${estimateMinutes(mixOfQuestions(items))} phút`}
          </p>
          <p className="text-pretty text-ink-soft tabular-nums">{missing ?? levelSummary(items)}</p>
        </div>
        <Button size="lg" pending={isSaving} disabled={missing !== null} onClick={onSave}>
          {!isSaving && <FileCheck aria-hidden />}
          Lưu đề
        </Button>
      </footer>
    </div>
  )
}
