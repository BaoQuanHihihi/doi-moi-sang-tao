import {
  EXAM_MIN_QUESTIONS,
  type ExamDetail,
  LEVEL_LABELS,
  LevelSchema,
  QUESTION_TYPE_LABELS,
  type Question,
  type QuestionEdit,
  QuestionTypeSchema,
} from '@dvs/shared'
import { useBlocker } from '@tanstack/react-router'
import { Trash2, TriangleAlert } from 'lucide-react'
import { type FormEvent, type RefObject, useId, useRef, useState } from 'react'
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Drawer } from '@/components/ui/drawer'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { ChoiceFields } from './ChoiceFields'
import { FigureField } from './FigureField'
import { FormulaBar } from './FormulaBar'
import { type InsertTarget, insertInto } from './insertTarget'
import { QuestionBody, type QuestionContent } from './QuestionBody'
import {
  ANSWER_MAX,
  blankDraft,
  type DraftErrors,
  draftOf,
  isSameDraft,
  parseDraft,
  type QuestionDraft,
  SOLUTION_MAX,
  TEXT_MAX,
  willOutdateVerify,
} from './questionDraft'
import { isGeometry } from './questionList'
import { SkillSelect } from './SkillSelect'

const DISCARD_WARNING = 'Câu này có thay đổi chưa lưu. Đóng lại thì phần vừa sửa sẽ mất. Vẫn đóng?'

interface ChipFieldProps<T extends string> {
  label: string
  value: T
  options: readonly T[]
  labels: Readonly<Record<T, string>>
  onChange: (value: T) => void
}

function ChipField<T extends string>({
  label,
  value,
  options,
  labels,
  onChange,
}: ChipFieldProps<T>) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <p id={id} className="text-sm font-semibold">
        {label}
      </p>
      <RadioGroup
        aria-labelledby={id}
        value={value}
        onValueChange={(next) => {
          const option = options.find((item) => item === next)
          if (option) onChange(option)
        }}
      >
        {options.map((option) => (
          <RadioChip key={option} value={option}>
            {labels[option]}
          </RadioChip>
        ))}
      </RadioGroup>
    </div>
  )
}

/** Nội dung đang gõ dưới dạng câu hỏi; ô còn trống hiện dấu ba chấm. */
function previewOf(draft: QuestionDraft, figureSvg: string | undefined): QuestionContent {
  const orDots = (text: string) => text.trim() || '…'
  return {
    type: draft.type,
    text: orDots(draft.text),
    answer: draft.type === 'mcq' ? (draft.correct ?? '…') : orDots(draft.answer),
    solution: orDots(draft.solution),
    ...(draft.type === 'mcq' ? { choices: draft.choices.map(orDots) } : {}),
    ...(figureSvg ? { figureSvg } : {}),
  }
}

interface QuestionDrawerProps {
  open: boolean
  onClose: () => void
  detail: ExamDetail
  /** Vắng = thêm câu mới. */
  question: Question | undefined
  number: number
  isSaving: boolean
  onSave: (edit: QuestionEdit) => void
  /** Trả Promise để hộp xác nhận chờ xong mới đóng. */
  onDelete: (id: string) => Promise<unknown>
  returnFocusRef: RefObject<HTMLElement | null>
}

/** Ngăn sửa một câu (F05): biểu mẫu bên trái, tờ giấy xem trước bên phải. Mỗi lần mở là một bản nháp mới. */
export function QuestionDrawer({
  open,
  onClose,
  detail,
  question,
  number,
  isSaving,
  onSave,
  onDelete,
  returnFocusRef,
}: QuestionDrawerProps) {
  const { exam, grading } = detail
  const [initial] = useState(() =>
    question ? draftOf(question) : blankDraft(exam.questions.at(-1)?.skillId ?? ''),
  )
  const [draft, setDraft] = useState(initial)
  const [removeFigure, setRemoveFigure] = useState(false)
  const [errors, setErrors] = useState<DraftErrors>({})
  const formRef = useRef<HTMLFormElement>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const target = useRef<InsertTarget | null>(null)

  const isDirty = !isSameDraft(draft, initial) || removeFigure
  useBlocker({
    shouldBlockFn: () => open && isDirty && !isSaving && !window.confirm(DISCARD_WARNING),
    enableBeforeUnload: () => open && isDirty,
  })

  const patch = (changes: Partial<QuestionDraft>) =>
    setDraft((current) => ({ ...current, ...changes }))

  const insert = (tex: string) => {
    const fallback = textRef.current && {
      element: textRef.current,
      change: (text: string) => patch({ text }),
    }
    // Ô vừa gõ có thể đã biến mất khi đổi loại câu.
    const active = target.current?.element.isConnected ? target.current : fallback
    if (active) insertInto(active, tex)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = parseDraft(draft, question)
    if (result.ok) {
      setErrors({})
      onSave({ ...result.edit, ...(removeFigure ? { figureSvg: null } : {}) })
      return
    }
    setErrors(result.errors)
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
    )
  }

  const figureSvg = removeFigure ? undefined : question?.figureSvg
  const isGraded = grading !== null
  const canDelete = question && !isGraded && exam.questions.length > EXAM_MIN_QUESTIONS

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        // Đang lưu thì chờ xong: bản nháp đã gửi đi, đóng lúc này không bỏ được nữa.
        if (!next && !isSaving && (!isDirty || window.confirm(DISCARD_WARNING))) onClose()
      }}
      title={question ? `Sửa câu ${number}` : 'Thêm câu hỏi'}
      returnFocusRef={returnFocusRef}
      size="wide"
    >
      <form ref={formRef} noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        <div
          inert={isSaving}
          className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:overflow-hidden"
        >
          <div className="px-5 pb-6 lg:overflow-y-auto">
            <FormulaBar onInsert={insert} />
            <div className="grid gap-5 pt-5">
              {!question && (
                <ChipField
                  label="Loại câu"
                  value={draft.type}
                  options={QuestionTypeSchema.options}
                  labels={QUESTION_TYPE_LABELS}
                  onChange={(type) => patch({ type })}
                />
              )}
              <Field
                label="Nội dung"
                hint="Đặt công thức giữa hai dấu $, ví dụ $x^{2}$."
                error={errors.text}
              >
                {(control) => (
                  <Textarea
                    {...control}
                    ref={textRef}
                    maxLength={TEXT_MAX}
                    value={draft.text}
                    onChange={(event) => patch({ text: event.target.value })}
                    onFocus={(event) => {
                      target.current = {
                        element: event.currentTarget,
                        change: (text) => patch({ text }),
                      }
                    }}
                  />
                )}
              </Field>
              {draft.type === 'mcq' ? (
                <ChoiceFields
                  draft={draft}
                  errors={errors}
                  onChange={setDraft}
                  onTarget={(next) => {
                    target.current = next
                  }}
                />
              ) : (
                <Field label="Đáp án" error={errors.answer}>
                  {(control) => (
                    <Input
                      {...control}
                      autoComplete="off"
                      maxLength={ANSWER_MAX}
                      value={draft.answer}
                      onChange={(event) => patch({ answer: event.target.value })}
                      onFocus={(event) => {
                        target.current = {
                          element: event.currentTarget,
                          change: (answer) => patch({ answer }),
                        }
                      }}
                    />
                  )}
                </Field>
              )}
              <Field label="Lời giải" error={errors.solution}>
                {(control) => (
                  <Textarea
                    {...control}
                    maxLength={SOLUTION_MAX}
                    value={draft.solution}
                    onChange={(event) => patch({ solution: event.target.value })}
                    onFocus={(event) => {
                      target.current = {
                        element: event.currentTarget,
                        change: (solution) => patch({ solution }),
                      }
                    }}
                  />
                )}
              </Field>
              <ChipField
                label="Mức độ"
                value={draft.level}
                options={LevelSchema.options}
                labels={LEVEL_LABELS}
                onChange={(level) => patch({ level })}
              />
              <Field label="Kỹ năng" error={errors.skillId}>
                {(control) => (
                  <SkillSelect
                    {...control}
                    exam={exam}
                    value={draft.skillId}
                    onChange={(skillId) => patch({ skillId })}
                  />
                )}
              </Field>
              {(isGeometry(draft.skillId) || question?.figureSvg) && (
                <FigureField
                  examId={exam.id}
                  question={question}
                  isTextChanged={draft.text !== question?.text}
                  isRemoved={removeFigure}
                  onRemovedChange={setRemoveFigure}
                />
              )}
            </div>
          </div>
          <section
            aria-label="Xem trước"
            className="border-rule bg-paper-deep px-5 py-5 max-lg:border-t lg:overflow-y-auto lg:border-l"
          >
            <h3 className="mb-2 text-sm font-semibold">Xem trước</h3>
            <div className="light-paper exam-paper rounded-sheet border border-rule px-5 py-5 shadow-sheet">
              <QuestionBody
                number={number}
                question={previewOf(draft, figureSvg)}
                columns={1}
                showAnswer
              />
            </div>
          </section>
        </div>
        <footer className="border-t border-rule px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div aria-live="polite">
            {question && willOutdateVerify(draft, question) && (
              <p className="mb-3 flex items-start gap-2 text-sm">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-gap" aria-hidden />
                Lưu xong, kết quả kiểm tra đáp án của câu này sẽ thành "đã cũ". Nhớ kiểm tra lại.
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button type="submit" pending={isSaving} className="max-sm:flex-1">
              Lưu câu hỏi
            </Button>
            {canDelete && (
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" className="text-pen-red" disabled={isSaving}>
                    <Trash2 aria-hidden />
                    Xóa câu
                  </Button>
                }
                first={{
                  title: `Xóa câu ${number}?`,
                  description: 'Câu hỏi, đáp án, lời giải và hình của câu này sẽ bị xóa khỏi đề.',
                }}
                second={{
                  title: 'Xóa hẳn câu này?',
                  description: 'Không lấy lại được sau khi xóa.',
                }}
                confirmLabel="Xóa câu"
                onConfirm={() => onDelete(question.id)}
              />
            )}
          </div>
        </footer>
      </form>
    </Drawer>
  )
}
