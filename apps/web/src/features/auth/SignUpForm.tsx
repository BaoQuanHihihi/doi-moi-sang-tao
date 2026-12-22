import { PASSWORD_MIN, SignUpSchema } from '@dvs/shared'
import { useForm } from '@tanstack/react-form'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { firstError, focusFirstInvalid } from '@/lib/form'
import { FormAlert } from './FormAlert'
import { PasswordInput } from './PasswordInput'
import { useSignUp } from './useAuthActions'

export function SignUpForm({ redirectTo }: { redirectTo: string | undefined }) {
  const signUp = useSignUp(redirectTo)
  const formRef = useRef<HTMLFormElement>(null)
  const form = useForm({
    defaultValues: { name: '', email: '', password: '' },
    validators: { onSubmit: SignUpSchema },
    onSubmit: ({ value }) => signUp.mutate(SignUpSchema.parse(value)),
    onSubmitInvalid: () => focusFirstInvalid(formRef.current),
  })
  return (
    <form
      ref={formRef}
      noValidate
      className="grid gap-4"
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
      <form.Field name="email">
        {(field) => (
          <Field label="Email" error={firstError(field.state.meta.errors)}>
            {(control) => (
              <Input
                {...control}
                type="email"
                autoComplete="email"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </Field>
        )}
      </form.Field>
      <form.Field name="password">
        {(field) => (
          <Field
            label="Mật khẩu"
            hint={`Ít nhất ${PASSWORD_MIN} ký tự.`}
            error={firstError(field.state.meta.errors)}
          >
            {(control) => (
              <PasswordInput
                {...control}
                autoComplete="new-password"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </Field>
        )}
      </form.Field>
      <FormAlert error={signUp.error} />
      <Button type="submit" variant="ink" pending={signUp.isPending}>
        Tạo tài khoản
      </Button>
    </form>
  )
}
