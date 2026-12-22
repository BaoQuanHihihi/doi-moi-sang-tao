import {
  type Curriculum,
  type CustomErrorInput,
  CustomErrorInputSchema,
  ERROR_DETAIL_MAX,
  ERROR_LABEL_MAX,
} from '@dvs/shared'
import { useForm } from '@tanstack/react-form'
import { useRef } from 'react'
import { z } from 'zod'
import { MathText } from '@/components/math/MathText'
import { SkillOptions } from '@/components/skills/SkillOptions'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { firstError, focusFirstInvalid } from '@/lib/form'
import { FormulaBar } from '../exam/FormulaBar'
import { type InsertTarget, insertInto } from '../exam/insertTarget'

const FormSchema = z.object({
  skillId: z.string().min(1, 'Chọn kỹ năng em hay mắc lỗi này.'),
  label: z.string().trim().min(1, 'Ghi ngắn gọn em sai thế nào.').max(ERROR_LABEL_MAX),
  wrongExample: z.string().max(ERROR_DETAIL_MAX),
  tip: z.string().max(ERROR_DETAIL_MAX),
})

interface ErrorFormProps {
  grades: Curriculum['grades']
  /** Kỹ năng chọn sẵn khi bấm "Thêm lỗi" ở một kỹ năng. */
  initialSkillId: string
  pending: boolean
  onSubmit: (input: CustomErrorInput) => void
}

/** Biểu mẫu thêm lỗi riêng (F12). */
export function ErrorForm({ grades, initialSkillId, pending, onSubmit }: ErrorFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const exampleRef = useRef<HTMLTextAreaElement>(null)
  const target = useRef<InsertTarget | null>(null)
  const form = useForm({
    defaultValues: { skillId: initialSkillId, label: '', wrongExample: '', tip: '' },
    validators: { onSubmit: FormSchema },
    onSubmit: ({ value }) =>
      onSubmit(
        CustomErrorInputSchema.parse({
          skillId: value.skillId,
          label: value.label,
          wrongExample: value.wrongExample.trim() || undefined,
          tip: value.tip.trim() || undefined,
        }),
      ),
    onSubmitInvalid: () => focusFirstInvalid(formRef.current),
  })

  const insert = (tex: string) => {
    const fallback = exampleRef.current && {
      element: exampleRef.current,
      change: (value: string) => form.setFieldValue('wrongExample', value),
    }
    const active = target.current ?? fallback
    if (active) insertInto(active, tex)
  }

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
      <div inert={pending} className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
        <FormulaBar onInsert={insert} />
        <div className="grid gap-5 pt-5">
          <form.Field name="skillId">
            {(field) => (
              <Field label="Kỹ năng" error={firstError(field.state.meta.errors)}>
                {(control) => (
                  <Select
                    {...control}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  >
                    <option value="">Chọn kỹ năng</option>
                    <SkillOptions grades={grades} />
                  </Select>
                )}
              </Field>
            )}
          </form.Field>
          <form.Field name="label">
            {(field) => (
              <Field
                label="Em sai thế nào?"
                hint="Dòng này hiện thành nút chọn nhanh khi bạn chấm câu sai."
                error={firstError(field.state.meta.errors)}
              >
                {(control) => (
                  <Input
                    {...control}
                    autoComplete="off"
                    maxLength={ERROR_LABEL_MAX}
                    placeholder="Ví dụ: quên đổi dấu khi chuyển vế"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onFocus={(event) => {
                      target.current = { element: event.currentTarget, change: field.handleChange }
                    }}
                  />
                )}
              </Field>
            )}
          </form.Field>
          <form.Field name="wrongExample">
            {(field) => (
              <div className="grid gap-2">
                <Field
                  label="Ví dụ bài làm sai (không bắt buộc)"
                  hint="Đặt công thức giữa hai dấu $, ví dụ $x+3=5$."
                  error={firstError(field.state.meta.errors)}
                >
                  {(control) => (
                    <Textarea
                      {...control}
                      ref={exampleRef}
                      maxLength={ERROR_DETAIL_MAX}
                      value={field.state.value}
                      onChange={(event) => field.handleChange(event.target.value)}
                      onFocus={(event) => {
                        target.current = {
                          element: event.currentTarget,
                          change: field.handleChange,
                        }
                      }}
                    />
                  )}
                </Field>
                {field.state.value.includes('$') && (
                  <p className="rounded-sm border border-rule bg-paper px-3 py-2 font-exam text-lg text-pen-blue">
                    <span className="sr-only">Xem trước: </span>
                    <MathText>{field.state.value}</MathText>
                  </p>
                )}
              </div>
            )}
          </form.Field>
          <form.Field name="tip">
            {(field) => (
              <Field label="Cách nhắc (không bắt buộc)" error={firstError(field.state.meta.errors)}>
                {(control) => (
                  <Textarea
                    {...control}
                    maxLength={ERROR_DETAIL_MAX}
                    placeholder="Ví dụ: bảo em khoanh hạng tử sắp chuyển vế trước khi viết"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onFocus={(event) => {
                      target.current = { element: event.currentTarget, change: field.handleChange }
                    }}
                  />
                )}
              </Field>
            )}
          </form.Field>
        </div>
      </div>
      <footer className="border-t border-rule p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button type="submit" className="w-full" pending={pending}>
          Thêm lỗi riêng
        </Button>
      </footer>
    </form>
  )
}
