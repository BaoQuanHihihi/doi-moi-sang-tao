import { SignInSchema } from '@dvs/shared'
import { useForm } from '@tanstack/react-form'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { firstError, focusFirstInvalid } from '@/lib/form'
import { FormAlert } from './FormAlert'
import { PasswordInput } from './PasswordInput'
import { useSignIn } from './useAuthActions'

export function SignInForm({ redirectTo }: { redirectTo: string | undefined }) {
  const signIn = useSignIn(redirectTo)
  const formRef = useRef<HTMLFormElement>(null)
  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: { onSubmit: SignInSchema },
    onSubmit: ({ value }) => signIn.mutate(SignInSchema.parse(value)),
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
          <Field label="Mật khẩu" error={firstError(field.state.meta.errors)}>
            {(control) => (
              <PasswordInput
                {...control}
                autoComplete="current-password"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </Field>
        )}
      </form.Field>
      <FormAlert error={signIn.error} />
      <Button type="submit" variant="ink" pending={signIn.isPending}>
        Đăng nhập
      </Button>
    </form>
  )
}
