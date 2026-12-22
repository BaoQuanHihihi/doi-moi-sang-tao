import { useSortable } from '@dnd-kit/react/sortable'
import { type BankItem, LEVEL_LABELS, QUESTION_TYPE_LABELS } from '@dvs/shared'
import { cn } from 'cn'
import { GripVertical, X } from 'lucide-react'
import { MathText } from '@/components/math/MathText'
import type { DragLabel } from '@/lib/dnd'
import { BANK_TYPE, PICKED_TYPE } from './drag'

const ACCEPTED = [BANK_TYPE, PICKED_TYPE]

interface PickedQuestionProps {
  item: BankItem
  index: number
  onRemove: () => void
}

/** Một câu đã nằm trên tờ đề: kéo tay cầm để đổi chỗ, bấm dấu nhân để bỏ. */
export function PickedQuestion({ item, index, onRemove }: PickedQuestionProps) {
  const number = index + 1
  const data: DragLabel = { label: `câu ${number}` }
  const { ref, handleRef, isDragging } = useSortable({
    id: item.id,
    index,
    type: PICKED_TYPE,
    accept: ACCEPTED,
    data,
  })
  return (
    <li
      ref={ref}
      className={cn(
        'relative grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-start rounded-sm bg-sheet py-1',
        isDragging && 'z-20 shadow-pop ring-1 ring-ink',
      )}
    >
      <button
        ref={handleRef}
        type="button"
        aria-label={`Kéo để đổi chỗ câu ${number}`}
        className="grid size-11 cursor-grab touch-none place-items-center rounded-md text-ink-soft hover:text-ink active:cursor-grabbing"
      >
        <GripVertical className="size-5" aria-hidden />
      </button>
      <div className="min-w-0 py-1.5">
        <p className="line-clamp-3 text-pretty">
          <strong className="mr-1.5 font-bold">Câu {number}.</strong>
          <MathText>{item.text}</MathText>
        </p>
        <p className="font-sans text-xs text-ink-soft">
          {QUESTION_TYPE_LABELS[item.type]}, {LEVEL_LABELS[item.level].toLowerCase()}
          {item.hasFigure && ', có hình'}
        </p>
      </div>
      <button
        type="button"
        aria-label={`Bỏ câu ${number} khỏi đề`}
        onClick={onRemove}
        className="grid size-11 place-items-center rounded-md text-ink-soft hover:bg-paper-deep hover:text-pen-red"
      >
        <X className="size-[1.125rem]" aria-hidden />
      </button>
    </li>
  )
}
