import {
  GradeSchema,
  STUDENT_NAME_MAX,
  STUDENT_NOTE_MAX,
  type StudentInput,
  StudentInputSchema,
  type StudentNotes,
} from '@dvs/shared'
import { useForm } from '@tanstack/react-form'
import { useId, useRef } from 'react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { firstError, focusFirstInvalid } from '@/lib/form'
import { NOTE_FIELDS } from './notes'

const NoteSchema = z.string().max(STUDENT_NOTE_MAX, `Tối đa ${STUDENT_NOTE_MAX} ký tự.`)

/** Biểu mẫu giữ lớp ở dạng chuỗi (nút chọn) và cho phép chưa chọn; lúc gửi mới đổi sang `StudentInput`. */
const StudentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nhập tên của em.')
    .max(STUDENT_NAME_MAX, `Tối đa ${STUDENT_NAME_MAX} ký tự.`),
  grade: z.string().refine((value) => GradeSchema.safeParse(Number(value)).success, {
    message: 'Chọn lớp em đang học.',
  }),
  notes: z.object({
    level: NoteSchema,
    commonMistakes: NoteSchema,
    attitude: NoteSchema,
    goal: NoteSchema,
  }),
})
type StudentFormValues = z.infer<typeof StudentFormSchema>

function toFormValues(initial: StudentInput | undefined): StudentFormValues {
  const notes: StudentNotes = initial?.notes ?? {}
  return {
    name: initial?.name ?? '',
    grade: initial ? String(initial.grade) : '',
    notes: {
      level: notes.level ?? '',
      commonMistakes: notes.commonMistakes ?? '',
      attitude: notes.attitude ?? '',
      goal: notes.goal ?? '',
    },
  }
}

interface StudentFormProps {
  initial?: StudentInput
  submitLabel: string
  pending: boolean
  onSubmit: (input: StudentInput) => void
}

/** Biểu mẫu hồ sơ học sinh: tên, lớp và bốn ô ghi chú (F02). */
export function StudentForm({ initial, submitLabel, pending, onSubmit }: StudentFormProps) {
  const gradeLabelId = useId()
  const gradeErrorId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const form = useForm({
    defaultValues: toFormValues(initial),
    validators: { onSubmit: StudentFormSchema },
    onSubmit: ({ value }) =>
      onSubmit(StudentInputSchema.parse({ ...value, grade: Number(value.grade) })),
    onSubmitInvalid: () => focusFirstInvalid(formRef.current),
  })
  return (
    <form
      ref={formRef}
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <div className="grid flex-1 content-start gap-5 overflow-y-auto p-5">
        <form.Field name="name">
          {(field) => (
            <Field
              label="Tên của em"
              hint="Ghi tên gọi hoặc họ tên. AI và báo cáo phụ huynh chỉ thấy tên gọi."
              error={firstError(field.state.meta.errors)}
            >
              {(control) => (
                <Input
                  {...control}
                  autoComplete="off"
                  // Ngăn kéo vừa mở để thêm em mới thì gõ tên được ngay.
                  autoFocus={initial === undefined}
                  placeholder="Ví dụ: Minh An"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              )}
            </Field>
          )}
        </form.Field>
        <form.Field name="grade">
          {(field) => {
            const error = firstError(field.state.meta.errors)
            return (
              <div className="grid gap-1.5">
                <p id={gradeLabelId} className="text-sm font-semibold">
                  Lớp
                </p>
                <RadioGroup
                  aria-labelledby={gradeLabelId}
                  aria-describedby={error ? gradeErrorId : undefined}
                  value={field.state.value}
                  onValueChange={(value) => field.handleChange(value)}
                >
                  {GradeSchema.def.values.map((grade, index) => (
                    <RadioChip
                      key={grade}
                      value={String(grade)}
                      className="min-w-14 justify-center"
                      aria-invalid={error && index === 0 ? true : undefined}
                    >
                      {grade}
                    </RadioChip>
                  ))}
                </RadioGroup>
                {error && (
                  <p id={gradeErrorId} className="text-sm font-medium text-pen-red">
                    {error}
                  </p>
                )}
              </div>
            )
          }}
        </form.Field>
        <fieldset className="grid gap-4 border-t border-rule pt-5">
          <legend className="sr-only">Ghi chú về em</legend>
          <p className="text-sm text-pretty text-ink-soft">
            Bốn ô dưới không bắt buộc. Ghi càng cụ thể, đề luyện càng nhắm đúng chỗ em sai.
          </p>
          {NOTE_FIELDS.map(({ key, label, placeholder }) => (
            <form.Field key={key} name={`notes.${key}`}>
              {(field) => (
                <Field label={label} error={firstError(field.state.meta.errors)}>
                  {(control) => (
                    <Textarea
                      {...control}
                      placeholder={placeholder}
                      value={field.state.value}
                      onChange={(event) => field.handleChange(event.target.value)}
                    />
                  )}
                </Field>
              )}
            </form.Field>
          ))}
        </fieldset>
      </div>
      <footer className="border-t border-rule p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button type="submit" className="w-full" pending={pending}>
          {submitLabel}
        </Button>
      </footer>
    </form>
  )
}
