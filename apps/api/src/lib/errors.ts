/**
 * Lỗi API thống nhất: mọi lỗi trả `{ error: { code, message } }` với message tiếng Việt;
 * lỗi kiểm tra dữ liệu (400) kèm danh sách `fields`.
 */
import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { z } from 'zod'

// Thông báo kiểm tra dữ liệu của Zod bằng tiếng Việt (cùng bản zod với @dvs/shared).
z.config(z.locales.vi())

export interface FieldIssue {
  path: string
  message: string
}

export interface ErrorBody {
  error: { code: string; message: string; fields?: FieldIssue[] }
}

/** Lỗi nghiệp vụ có mã trạng thái HTTP và mã lỗi ổn định cho client. */
export class AppError extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    readonly code: string,
    message: string,
    readonly fields?: FieldIssue[],
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export const unauthorized = () =>
  new AppError(401, 'unauthorized', 'Bạn cần đăng nhập để tiếp tục.')

export const forbidden = (message: string) => new AppError(403, 'forbidden', message)

export const notFound = (what = 'Không tìm thấy dữ liệu.') => new AppError(404, 'not_found', what)

export function errorBody(code: string, message: string, fields?: FieldIssue[]): ErrorBody {
  return { error: { code, message, ...(fields ? { fields } : {}) } }
}

/** Đổi lỗi Zod thành danh sách trường sai để hiển thị cạnh ô nhập. */
export function toFieldIssues(error: z.core.$ZodError): FieldIssue[] {
  return error.issues.map((issue) => ({
    path: issue.path.map(String).join('.'),
    message: issue.message,
  }))
}

export const VALIDATION_MESSAGE = 'Dữ liệu chưa hợp lệ. Kiểm tra lại các ô được đánh dấu.'

/** Hàm `onError` của Hono: AppError → đúng mã; lỗi bất ngờ → 500, chi tiết chỉ ghi log. */
export function handleError(error: Error, c: Context) {
  if (error instanceof AppError) {
    return c.json(errorBody(error.code, error.message, error.fields), error.status)
  }
  // Hono ném HTTPException (ví dụ JSON hỏng); giữ mã trạng thái nhưng dùng thông báo tiếng Việt.
  const status = 'status' in error && typeof error.status === 'number' ? error.status : 500
  if (status === 400) {
    return c.json(
      errorBody('bad_request', 'Yêu cầu không đọc được. Kiểm tra lại dữ liệu gửi lên.'),
      400,
    )
  }
  console.error('[lỗi máy chủ]', error)
  return c.json(errorBody('internal', 'Có lỗi không mong muốn. Bấm lại để thử lần nữa.'), 500)
}

export function handleNotFound(c: Context) {
  return c.json(errorBody('not_found', 'Không tìm thấy địa chỉ này.'), 404)
}
