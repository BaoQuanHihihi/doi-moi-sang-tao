import {
  type Question,
  RESULT_NOTE_MAX,
  RESULT_STATUS_LABELS,
  ResultStatusSchema,
} from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { MessageSquarePlus, TriangleAlert } from 'lucide-react'
import { type Ref, useId, useState } from 'react'
import { GradeMark } from '@/components/GradeMark'
import { MathText } from '@/components/math/MathText'
import { LevelPill } from '@/components/skills/LevelPill'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { topicErrorsQuery } from '@/lib/queries'
import { Figure } from '../exam/Figure'
import { LETTERS } from '../exam/questionDraft'
import { answerText, topicIdOf } from '../exam/questionList'
import { causesFor } from './causes'
import {
  type Cause,
  type CauseLabels,
  chooseOption,
  isCausePicked,
  type QuestionGrade,
  setStatus,
  toggleCause,
} from './gradingDraft'
import { needsReview, type Suggestion } from './photoSuggestions'
import { SuggestionNote } from './SuggestionNote'

const pressedClass =
  'aria-pressed:border-ink aria-pressed:bg-marker aria-pressed:text-[#1b2a41] dark:aria-pressed:border-marker'

/** Đề bài rút gọn ba dòng; mở ra để xem trọn câu, hình, phương án và lời giải. */
function QuestionSummary({ question }: { question: Question }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <div>
      <p className={cn('font-exam text-lg text-pretty', !isOpen && 'line-clamp-3')}>
        <MathText>{question.text}</MathText>
      </p>
      {isOpen && (
        <div className="mt-2 font-exam">
          {question.figureSvg && (
            <div className="light-paper rounded-sm bg-sheet p-2">
              <Figure svg={question.figureSvg} />
            </div>
          )}
          {question.choices?.map((choice, index) => (
            <p key={LETTERS[index]}>
              {LETTERS[index]}. <MathText>{choice}</MathText>
            </p>
          ))}
          <p className="mt-1">
            <strong className="font-semibold">Lời giải:</strong>{' '}
            <MathText>{question.solution}</MathText>
          </p>
        </div>
      )}
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex min-h-11 items-center text-sm font-medium text-ink-soft underline underline-offset-4 hover:text-ink"
      >
        {isOpen ? 'Thu gọn' : 'Xem cả câu và lời giải'}
      </button>
      <p className="font-exam">
        <strong className="font-semibold">Đáp án:</strong>{' '}
        <MathText>{answerText(question)}</MathText>
      </p>
      {question.verifyStatus === 'mismatch' && question.verifyAiAnswer && (
        <p className="mt-1 flex items-start gap-1.5 text-sm font-medium text-gap">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            AI giải ra <MathText>{question.verifyAiAnswer}</MathText>, khác đáp án của đề. Xem lại
            trước khi chấm.
          </span>
        </p>
      )}
    </div>
  )
}

interface CausePickerProps {
  question: Question
  grade: QuestionGrade
  labels: CauseLabels
  onChange: (grade: QuestionGrade) => void
}

/** Nguyên nhân sai để chạm chọn: của phương án em khoanh trước, rồi lỗi hay gặp của kỹ năng. */
function CausePicker({ question, grade, labels, onChange }: CausePickerProps) {
  const labelId = useId()
  const { data: errors, isError, refetch } = useQuery(topicErrorsQuery(topicIdOf(question.skillId)))
  if (isError && !errors) {
    return (
      <p className="flex flex-wrap items-center gap-x-3 text-sm text-ink-soft">
        Chưa tải được lỗi gợi ý.
        <Button variant="ghost" size="sm" onClick={() => void refetch()}>
          Tải lại
        </Button>
      </p>
    )
  }
  const causes = causesFor(question, grade, errors ?? [])
  if (causes.length === 0) return null
  const toggle = (cause: Cause) => onChange(toggleCause(question, grade, cause, labels))
  return (
    <div>
      <p id={labelId} className="text-sm font-semibold">
        Vì sao sai?
      </p>
      <ul aria-labelledby={labelId} className="mt-1.5 flex flex-wrap gap-2">
        {causes.map((cause) => (
          <li key={cause.label}>
            <button
              type="button"
              aria-pressed={isCausePicked(grade, cause)}
              onClick={() => toggle(cause)}
              className={cn(
                'min-h-11 rounded-sm border-[1.5px] border-rule-strong bg-sheet px-3 py-1.5 text-left text-sm text-pretty hover:border-ink',
                pressedClass,
              )}
            >
              <MathText>{cause.label}</MathText>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface NoteFieldProps {
  grade: QuestionGrade
  onChange: (grade: QuestionGrade) => void
  onSkipNote: () => void
}

function NoteField({ grade, onChange, onSkipNote }: NoteFieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        Ghi chú
      </label>
      <Textarea
        id={id}
        rows={1}
        maxLength={RESULT_NOTE_MAX}
        placeholder="Ví dụ: quên đổi dấu khi chuyển vế"
        className="mt-1.5 min-h-11"
        value={grade.note}
        onChange={(event) => onChange({ ...grade, note: event.target.value })}
      />
      <Button variant="outline" size="sm" className="mt-2" onClick={onSkipNote}>
        Không ghi chú
      </Button>
    </div>
  )
}

interface QuestionCardProps {
  ref: Ref<HTMLLIElement>
  number: number
  question: Question
  grade: QuestionGrade
  labels: CauseLabels
  /** Đề xuất của AI khi chấm từ ảnh. */
  suggestion?: Suggestion | undefined
  onConfirmSuggestion: () => void
  isCurrent: boolean
  onFocus: () => void
  onChange: (grade: QuestionGrade) => void
  /** Bỏ ghi chú rồi sang câu sau. */
  onSkipNote: () => void
}

/** Thẻ chấm một câu (F07): dấu chấm hiện ngoài lề đỏ như trên bài làm thật. */
export function QuestionCard({
  ref,
  number,
  question,
  grade,
  labels,
  suggestion,
  onConfirmSuggestion,
  isCurrent,
  onFocus,
  onChange,
  onSkipNote,
}: QuestionCardProps) {
  const [isNoteOpen, setIsNoteOpen] = useState(false)
  const { status } = grade
  const isMissed = status === 'wrong' || status === 'skipped'
  const showNote = isMissed || (status === 'correct' && (isNoteOpen || grade.note !== ''))
  return (
    <li
      ref={ref}
      tabIndex={-1}
      aria-label={`Câu ${number}`}
      aria-current={isCurrent ? 'step' : undefined}
      onFocus={onFocus}
      className={cn(
        'grid scroll-mt-3 grid-cols-[3.25rem_minmax(0,1fr)] rounded-sheet border border-rule bg-sheet shadow-sheet outline-none sm:grid-cols-[4.5rem_minmax(0,1fr)] lg:scroll-mt-20',
        isCurrent && 'border-ink ring-1 ring-ink dark:border-marker dark:ring-marker',
      )}
    >
      <div
        className={cn(
          'flex flex-col items-center gap-2 border-r border-margin-red pt-4',
          needsReview(suggestion) && 'bg-marker/25 dark:bg-marker/10',
        )}
      >
        <span className="text-sm font-semibold">Câu {number}</span>
        {status && <GradeMark key={status} status={status} animated className="size-9" />}
      </div>
      <div className="grid gap-4 p-4">
        <div>
          <LevelPill level={question.level} className="float-right ml-3" />
          <QuestionSummary question={question} />
        </div>
        {suggestion && <SuggestionNote suggestion={suggestion} onConfirm={onConfirmSuggestion} />}
        {question.type === 'mcq' && (
          // biome-ignore lint/a11y/useSemanticElements: fieldset không xếp hàng ngang được với nhãn đứng trước
          <div role="group" aria-label="Em khoanh" className="flex flex-wrap items-center gap-2">
            <span className="w-full text-sm font-semibold sm:w-auto" aria-hidden>
              Em khoanh
            </span>
            {LETTERS.map((letter) => (
              <button
                key={letter}
                type="button"
                aria-pressed={grade.chosen === letter}
                onClick={() => onChange(chooseOption(question, grade, letter, labels))}
                className={cn(
                  'grid h-12 min-w-11 flex-1 place-items-center rounded-full border-[1.5px] border-rule-strong bg-sheet font-exam text-lg font-semibold hover:border-ink sm:max-w-16',
                  pressedClass,
                )}
              >
                {letter}
              </button>
            ))}
          </div>
        )}
        {/* biome-ignore lint/a11y/useSemanticElements: nhóm nút bật tắt, không phải ô nhập của biểu mẫu */}
        <div role="group" aria-label={`Chấm câu ${number}`} className="grid grid-cols-3 gap-2">
          {ResultStatusSchema.options.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={status === option}
              onClick={() => onChange(setStatus(question, grade, option, labels))}
              className="flex h-16 flex-col items-center justify-center gap-0.5 rounded-md border-[1.5px] border-rule-strong bg-sheet text-sm font-semibold whitespace-nowrap hover:border-ink aria-pressed:border-2 aria-pressed:border-current sm:h-14 sm:flex-row sm:gap-2 data-[status=correct]:aria-pressed:bg-filled-wash data-[status=correct]:aria-pressed:text-filled data-[status=skipped]:aria-pressed:bg-paper-deep data-[status=wrong]:aria-pressed:bg-pen-red/10 data-[status=wrong]:aria-pressed:text-pen-red"
              data-status={option}
            >
              <GradeMark status={option} decorative className="size-6" />
              {RESULT_STATUS_LABELS[option]}
            </button>
          ))}
        </div>
        {status === 'wrong' && (
          <CausePicker question={question} grade={grade} labels={labels} onChange={onChange} />
        )}
        {showNote ? (
          <NoteField grade={grade} onChange={onChange} onSkipNote={onSkipNote} />
        ) : (
          status === 'correct' && (
            <Button
              variant="ghost"
              size="sm"
              className="justify-self-start text-ink-soft"
              onClick={() => setIsNoteOpen(true)}
            >
              <MessageSquarePlus aria-hidden />
              Thêm ghi chú
            </Button>
          )
        )}
      </div>
    </li>
  )
}
