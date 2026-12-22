import type { ChoiceLetter } from '@dvs/shared'
import { RadioGroup } from 'radix-ui'
import { useId } from 'react'
import { Input } from '@/components/ui/input'
import type { InsertTarget } from './insertTarget'
import {
  CHOICE_MAX,
  type DraftErrors,
  LETTERS,
  type QuestionDraft,
  withChoice,
} from './questionDraft'

interface ChoiceFieldsProps {
  draft: QuestionDraft
  errors: DraftErrors
  onChange: (update: (draft: QuestionDraft) => QuestionDraft) => void
  onTarget: (target: InsertTarget) => void
}

/** Bốn phương án; khoanh chữ cái đứng trước để chọn đáp án đúng. */
export function ChoiceFields({ draft, errors, onChange, onTarget }: ChoiceFieldsProps) {
  const id = useId()
  const messages = [
    errors.answer,
    LETTERS.some((_, index) => errors[`choices.${index}`])
      ? 'Nhập đủ nội dung bốn phương án.'
      : undefined,
  ].filter((message) => message !== undefined)
  return (
    <div>
      <p id={`${id}-label`} className="text-sm font-semibold">
        Phương án
      </p>
      <p id={`${id}-hint`} className="text-sm text-ink-soft">
        Khoanh chữ cái của đáp án đúng.
      </p>
      <RadioGroup.Root
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-hint ${id}-error`}
        value={draft.correct ?? ''}
        onValueChange={(letter) =>
          onChange((current) => ({ ...current, correct: letter as ChoiceLetter }))
        }
        className="mt-2 grid gap-2"
      >
        {LETTERS.map((letter, index) => {
          const change = (value: string) => onChange((current) => withChoice(current, index, value))
          return (
            <div key={letter} className="flex items-center gap-2">
              <RadioGroup.Item
                value={letter}
                aria-label={`${letter} là đáp án đúng`}
                className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-transparent font-exam text-lg font-semibold hover:border-rule-strong data-[state=checked]:border-pen-red data-[state=checked]:text-pen-red"
              >
                {letter}
              </RadioGroup.Item>
              <Input
                aria-label={`Nội dung phương án ${letter}`}
                aria-invalid={errors[`choices.${index}`] ? true : undefined}
                aria-describedby={`${id}-error`}
                maxLength={CHOICE_MAX}
                autoComplete="off"
                value={draft.choices[index]}
                onChange={(event) => change(event.target.value)}
                onFocus={(event) => onTarget({ element: event.currentTarget, change })}
              />
            </div>
          )
        })}
      </RadioGroup.Root>
      <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-pen-red empty:hidden">
        {messages.join(' ')}
      </p>
    </div>
  )
}
