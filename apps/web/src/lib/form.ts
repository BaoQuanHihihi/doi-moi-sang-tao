/** Nối TanStack Form với Zod: lỗi đầu tiên của một ô, và lỗi từng ô do máy chủ trả về. */

/** Lỗi đầu tiên của ô (Zod trả issue có `message`). */
export function firstError(errors: readonly unknown[]): string | undefined {
  for (const error of errors) {
    if (typeof error === 'string') return error
    if (
      error &&
      typeof error === 'object' &&
      'message' in error &&
      typeof error.message === 'string'
    ) {
      return error.message
    }
  }
  return undefined
}

/** Đưa focus tới ô sai đầu tiên sau khi bấm gửi, để người dùng bàn phím và trình đọc màn hình biết chỗ sửa. */
export function focusFirstInvalid(form: HTMLFormElement | null): void {
  requestAnimationFrame(() => {
    form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  })
}
