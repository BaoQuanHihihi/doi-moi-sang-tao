import { type ReactNode, useId } from 'react'
import { Label } from './label'

interface FieldControlProps {
  id: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

interface FieldProps {
  label: string
  hint?: string
  error?: string | undefined
  /** Nhận id và thuộc tính ARIA để gắn vào ô nhập. */
  children: (control: FieldControlProps) => ReactNode
}

/** Nhãn + ô nhập + gợi ý + lỗi, đã nối ARIA. */
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': message ? messageId : undefined,
      })}
      {message && (
        <p
          id={messageId}
          className={error ? 'text-sm font-medium text-pen-red' : 'text-sm text-ink-soft'}
        >
          {message}
        </p>
      )}
    </div>
  )
}
