import { messageOf } from '@/lib/errors'

/** Lỗi của cả biểu mẫu (sai mật khẩu, mất mạng), đặt ngay trên nút gửi. */
export function FormAlert({ error }: { error: unknown }) {
  return (
    <div role="alert" className="empty:hidden">
      {error ? (
        <p className="rounded-sm bg-gap-wash px-3 py-2.5 text-sm font-medium text-pen-red">
          {messageOf(error)}
        </p>
      ) : null}
    </div>
  )
}
