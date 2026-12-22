import { useDraggable } from '@dnd-kit/react'
import { type BankItem, QUESTION_TYPE_LABELS } from '@dvs/shared'
import { cn } from 'cn'
import { Check, ChevronDown, GripVertical, Plus } from 'lucide-react'
import { MathText } from '@/components/math/MathText'
import { LevelPill } from '@/components/skills/LevelPill'
import { Button } from '@/components/ui/button'
import type { DragLabel } from '@/lib/dnd'
import { Figure } from '../exam/Figure'
import { LETTERS } from '../exam/questionDraft'
import { BANK_TYPE, bankDragId } from './drag'

/** Phương án rất ngắn thì xếp bốn cột cho gọn, như đề in. */
const SHORT_CHOICE_MAX = 12

function Choices({ choices, answer }: { choices: readonly string[]; answer: string | null }) {
  const isShort = choices.every((choice) => choice.length <= SHORT_CHOICE_MAX)
  return (
    <ol
      className={cn(
        'mt-1.5 grid gap-x-5 gap-y-0.5 font-exam',
        isShort ? 'grid-cols-2 sm:grid-cols-4' : 'sm:grid-cols-2',
      )}
    >
      {choices.map((choice, index) => {
        const letter = LETTERS[index]
        return (
          <li key={letter} className="flex min-w-0 items-baseline gap-1.5">
            <span className={cn('font-semibold', letter === answer && 'text-pen-red')}>
              {letter}.
            </span>
            <MathText className="min-w-0">{choice}</MathText>
          </li>
        )
      })}
    </ol>
  )
}

function Answer({ item }: { item: BankItem }) {
  return (
    <div className="mt-2 font-exam">
      <p>
        <strong className="font-semibold text-pen-red">Đáp án:</strong>{' '}
        <MathText>{item.answer}</MathText>
      </p>
      <p className="text-pretty">
        <strong className="font-semibold text-pen-red">Lời giải:</strong>{' '}
        <MathText>{item.solution}</MathText>
      </p>
    </div>
  )
}

interface BankQuestionProps {
  item: BankItem
  isPicked: boolean
  /** Đề đã đủ số câu. */
  isPaperFull: boolean
  isAnswerOpen: boolean
  onToggleAnswer: () => void
  onAdd: () => void
  onRemove: () => void
  onFilterSkill: () => void
}

/** Một câu trong ngân hàng: đề bài, thẻ tự động, nút thêm; tay cầm bên trái để kéo sang tờ đề. */
export function BankQuestion({
  item,
  isPicked,
  isPaperFull,
  isAnswerOpen,
  onToggleAnswer,
  onAdd,
  onRemove,
  onFilterSkill,
}: BankQuestionProps) {
  const isLocked = isPicked || isPaperFull
  const data: DragLabel & { item: BankItem } = { label: `câu ${item.skillTitle}`, item }
  const { ref, handleRef, isDragging } = useDraggable({
    id: bankDragId(item.id),
    type: BANK_TYPE,
    data,
    disabled: isLocked,
  })
  return (
    <article
      ref={ref}
      aria-label={item.skillTitle}
      className={cn(
        'grid border-b border-rule lg:grid-cols-[2.75rem_minmax(0,1fr)]',
        isDragging && 'opacity-45',
      )}
    >
      <div className="hidden border-r border-margin-red pt-2 lg:block">
        <button
          ref={handleRef}
          type="button"
          // Không dùng `disabled`: thả câu bằng bàn phím xong nút sẽ mất focus.
          aria-disabled={isLocked}
          tabIndex={isLocked ? -1 : undefined}
          aria-label="Kéo câu này sang đề"
          className={cn(
            'grid size-11 cursor-grab touch-none place-items-center rounded-md text-ink-soft hover:text-ink active:cursor-grabbing',
            // Không dùng `invisible`: phần tử ẩn hẳn thì không giữ được focus.
            isLocked && 'pointer-events-none opacity-0 focus-visible:opacity-45',
          )}
        >
          <GripVertical className="size-5" aria-hidden />
        </button>
      </div>
      <div className="min-w-0 px-4 py-3.5">
        <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
          <LevelPill level={item.level} />
          <span>{QUESTION_TYPE_LABELS[item.type]}</span>
          <span>Lớp {item.grade}</span>
          {item.source === 'exam' && <span>Từ đề của bạn</span>}
        </div>
        <p className="font-exam text-lg text-pretty">
          <MathText>{item.text}</MathText>
        </p>
        {item.figureSvg && (
          <div className="light-paper mt-1.5 w-fit max-w-full rounded-sm bg-sheet px-2">
            <Figure svg={item.figureSvg} className="max-h-52" />
          </div>
        )}
        {item.choices && (
          <Choices choices={item.choices} answer={isAnswerOpen ? item.answer : null} />
        )}
        {isAnswerOpen && <Answer item={item} />}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <button
            type="button"
            onClick={onFilterSkill}
            title="Chỉ xem câu của kỹ năng này"
            className="min-h-9 min-w-0 flex-1 basis-56 py-1 text-left text-sm text-pretty underline decoration-rule-strong underline-offset-4 hover:decoration-ink pointer-coarse:min-h-11"
          >
            {item.skillTitle}
            <span className="text-ink-soft"> ({item.topicTitle})</span>
          </button>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="text-ink-soft"
              aria-expanded={isAnswerOpen}
              onClick={onToggleAnswer}
            >
              Đáp án
              <ChevronDown
                aria-hidden
                className={cn('transition-transform', isAnswerOpen && 'rotate-180')}
              />
            </Button>
            <Button
              variant="outline"
              size="sm"
              aria-pressed={isPicked}
              disabled={!isPicked && isPaperFull}
              title={isPicked ? 'Bấm để bỏ khỏi đề' : undefined}
              onClick={isPicked ? onRemove : onAdd}
              className="min-w-28 aria-pressed:border-ink aria-pressed:bg-marker aria-pressed:text-[#1b2a41] dark:aria-pressed:border-marker"
            >
              {isPicked ? <Check aria-hidden /> : <Plus aria-hidden />}
              {isPicked ? 'Đã thêm' : 'Thêm'}
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
