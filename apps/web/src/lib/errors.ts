import { AI_ERROR_MESSAGES, ApiErrorBodySchema } from '@dvs/shared'

const GENERIC_MESSAGE = 'Có lỗi không mong muốn. Bấm lại để thử lần nữa.'

/** Lỗi khi gọi API; `message` luôn là tiếng Việt và hiển thị thẳng cho gia sư được. */
export class ApiError extends Error {
  constructor(
    /** Mã HTTP; 0 khi không tới được máy chủ. */
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: readonly { path: string; message: string }[] = [],
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export const networkError = () => new ApiError(0, 'network', AI_ERROR_MESSAGES.network)

export const invalidResponseError = () =>
  new ApiError(0, 'invalid_response', 'Dữ liệu máy chủ trả về không đọc được. Tải lại trang.')

export const isUnauthorized = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 401

export const isAbort = (error: unknown): boolean =>
  error instanceof DOMException && error.name === 'AbortError'

/** Đổi phản hồi lỗi (status ≥ 400) thành ApiError; thân lạ thì dùng thông báo chung. */
export async function errorFromResponse(response: {
  status: number
  json(): Promise<unknown>
}): Promise<ApiError> {
  const body = ApiErrorBodySchema.safeParse(await response.json().catch(() => null))
  if (body.success) {
    const { code, message, fields } = body.data.error
    return new ApiError(response.status, code, message, fields)
  }
  // Proxy của Vite trả 502/504 không có thân JSON khi API chưa chạy.
  if (response.status >= 502 && response.status <= 504) return networkError()
  return new ApiError(response.status, 'unknown', GENERIC_MESSAGE)
}

/** Thông báo tiếng Việt cho mọi loại lỗi; lỗi lạ không lộ chi tiết kỹ thuật. */
export function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : GENERIC_MESSAGE
}
