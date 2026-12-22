import {
  EXAM_MAX_QUESTIONS,
  EXAM_MIN_QUESTIONS,
  LEVEL_LABELS,
  type Level,
  LevelSchema,
  type Mix,
  mixTotal,
  QUESTION_TYPE_LABELS,
  type QuestionType,
  QuestionTypeSchema,
} from '@dvs/shared'
import { Minus, Plus } from 'lucide-react'
import { LevelPill } from '@/components/skills/LevelPill'
import { Button } from '@/components/ui/button'
import { changeCount } from './draft'

interface CounterProps {
  /** Ví dụ "câu trắc nghiệm mức dễ". */
  name: string
  value: number
  canAdd: boolean
  onChange: (delta: number) => void
}

/** Tới giới hạn thì dùng `aria-disabled` thay `disabled`, để nút đang bấm bằng bàn phím không mất focus. */
function Counter({ name, value, canAdd, onChange }: CounterProps) {
  const canRemove = value > 0
  return (
    <div className="inline-flex items-center rounded-md border-[1.5px] border-rule-strong">
      <Button
        variant="ghost"
        size="icon"
        className="w-10 rounded-none sm:w-11"
        aria-label={`Bớt một ${name}`}
        aria-disabled={!canRemove}
        onClick={() => canRemove && onChange(-1)}
      >
        <Minus aria-hidden />
      </Button>
      <output aria-label={`Số ${name}`} className="w-7 text-center text-lg font-bold tabular-nums">
        {value}
      </output>
      <Button
        variant="ghost"
        size="icon"
        className="w-10 rounded-none sm:w-11"
        aria-label={`Thêm một ${name}`}
        aria-disabled={!canAdd}
        onClick={() => canAdd && onChange(1)}
      >
        <Plus aria-hidden />
      </Button>
    </div>
  )
}

const counterName = (type: QuestionType, level: Level) =>
  `câu ${QUESTION_TYPE_LABELS[type].toLowerCase()} mức ${LEVEL_LABELS[level].toLowerCase()}`

/** Bước 3: số câu trắc nghiệm và tự luận theo từng mức. */
export function MixStep({ mix, onChange }: { mix: Mix; onChange: (mix: Mix) => void }) {
  const total = mixTotal(mix)
  return (
    <div>
      {LevelSchema.options.map((level) => (
        <fieldset
          key={level}
          className="grid grid-cols-2 items-end gap-x-3 gap-y-2 border-b border-rule py-3 first:pt-0 sm:grid-cols-[8rem_auto_1fr] sm:gap-x-6"
        >
          <legend className="sr-only">Mức {LEVEL_LABELS[level].toLowerCase()}</legend>
          <span className="col-span-2 sm:col-span-1 sm:flex sm:h-11 sm:items-center">
            <LevelPill level={level} />
          </span>
          {QuestionTypeSchema.options.map((type) => (
            <div key={type}>
              <p className="mb-1 text-sm text-ink-soft">{QUESTION_TYPE_LABELS[type]}</p>
              <Counter
                name={counterName(type, level)}
                value={mix[type][level]}
                canAdd={total < EXAM_MAX_QUESTIONS}
                onChange={(delta) => onChange(changeCount(mix, type, level, delta))}
              />
            </div>
          ))}
        </fieldset>
      ))}
      <p className="pt-3 text-sm" aria-live="polite">
        <span className="font-semibold">Tổng {total} câu.</span>{' '}
        <span className="text-ink-soft">
          Một đề có từ {EXAM_MIN_QUESTIONS} đến {EXAM_MAX_QUESTIONS} câu.
        </span>
      </p>
    </div>
  )
}
