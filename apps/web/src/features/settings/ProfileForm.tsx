import { AddressTermSchema, type Tutor, type TutorProfile, TutorProfileSchema } from '@dvs/shared'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useEffect, useId, useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'
import { sessionQuery, updateProfile } from '@/lib/auth'
import { messageOf } from '@/lib/errors'
import { firstError, focusFirstInvalid } from '@/lib/form'

function useSaveProfile() {
  const queryClient = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async (profile: TutorProfile) => {
      await updateProfile(profile)
      await queryClient.fetchQuery({ ...sessionQuery, staleTime: 0 })
      // Tên trên nhãn vở lấy từ ngữ cảnh của route nên phải nạp lại route.
      await router.invalidate()
    },
    onSuccess: () => toast.success('Đã lưu thay đổi'),
    onError: (error) => toast.error(messageOf(error)),
  })
}

export function ProfileForm({ tutor }: { tutor: Tutor }) {
  const save = useSaveProfile()
  const termLabelId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const defaultValues: TutorProfile = { name: tutor.name, addressTerm: tutor.addressTerm }
  const form = useForm({
    defaultValues,
    validators: { onSubmit: TutorProfileSchema },
    onSubmit: ({ value }) => save.mutate(TutorProfileSchema.parse(value)),
    onSubmitInvalid: () => focusFirstInvalid(formRef.current),
  })
  const { name, addressTerm } = tutor
  // Hồ sơ đổi từ nơi khác (khôi phục dữ liệu mẫu) thì điền lại; không dựng lại form để giữ focus ở nút Lưu.
  useEffect(() => form.reset({ name, addressTerm }), [form, name, addressTerm])
  return (
    <form
      ref={formRef}
      noValidate
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.Field name="name">
        {(field) => (
          <Field label="Họ tên" error={firstError(field.state.meta.errors)}>
            {(control) => (
              <Input
                {...control}
                autoComplete="name"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </Field>
        )}
      </form.Field>
      <Field label="Email" hint="Dùng để đăng nhập, không đổi được.">
        {(control) => <Input {...control} value={tutor.email} readOnly />}
      </Field>
      <form.Field name="addressTerm">
        {(field) => (
          <div className="grid gap-1.5">
            <p id={termLabelId} className="text-sm font-semibold">
              Xưng hô trong báo cáo gửi phụ huynh
            </p>
            <RadioGroup
              aria-labelledby={termLabelId}
              value={field.state.value}
              onValueChange={(value) => field.handleChange(AddressTermSchema.parse(value))}
            >
              {AddressTermSchema.options.map((term) => (
                <RadioChip key={term} value={term}>
                  {term}
                </RadioChip>
              ))}
            </RadioGroup>
            <p className="text-sm text-ink-soft">
              Ví dụ: “Tuần này {field.state.value} thấy em tiến bộ rõ ở phần lũy thừa.”
            </p>
          </div>
        )}
      </form.Field>
      <Button type="submit" className="justify-self-start" pending={save.isPending}>
        Lưu thay đổi
      </Button>
    </form>
  )
}
