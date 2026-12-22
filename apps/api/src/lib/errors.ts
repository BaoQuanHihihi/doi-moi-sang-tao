/**
 * Lỗi API thống nhất: mọi lỗi trả `{ error: { code, message } }` với message tiếng Việt;
 * lỗi kiểm tra dữ liệu (400) kèm danh sách `fields`.
 */
import { type AiError, isAiError } from '@dvs/ai'
import type { AiErrorCode } from '@dvs/shared'
import { DrizzleQueryError } from 'drizzle-orm/errors'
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

export const badRequest = (message: string, fields?: FieldIssue[]) =>
  new AppError(400, 'validation_error', message, fields)

export const conflict = (code: string, message: string) => new AppError(409, code, message)

/** Mã HTTP cho lỗi gọi AI. 499 (client đã ngắt) không có trong danh sách chuẩn của Hono. */
const AI_STATUS: Readonly<Record<AiErrorCode, ContentfulStatusCode>> = {
  rate_limited: 429,
  auth: 502,
  invalid_output: 502,
  network: 503,
  attachment: 422,
  aborted: 499 as ContentfulStatusCode,
  unknown: 502,
}

/**
 * Bản an toàn để ghi log: lỗi của Drizzle mang theo giá trị truy vấn (mã chia sẻ, ghi chú học sinh…)
 * nên chỉ giữ câu SQL và nguyên nhân.
 */
export function loggable(error: unknown): unknown {
  if (!(error instanceof DrizzleQueryError)) return error
  return `Lỗi truy vấn CSDL: ${error.query} (${error.cause?.message ?? 'không rõ nguyên nhân'})`
}

/** Ghi chi tiết kỹ thuật của lỗi AI ra log máy chủ (AiError không bao giờ chứa key). */
export function logAiError(error: AiError): void {
  if (error.code === 'aborted' || error.code === 'rate_limited') return
  console.error(`[lỗi AI] ${error.code}: ${error.detail ?? error.message}`)
}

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

const TOO_LARGE_MESSAGE = 'Dữ liệu gửi lên quá lớn. Thử bỏ bớt hoặc dùng file nhỏ hơn.'

const FOREIGN_ORIGIN_MESSAGE =
  'Yêu cầu đến từ địa chỉ không được phép. Mở lại đúng địa chỉ của ứng dụng rồi thử lại.'

/** Hàm `onError` của Hono: AppError → đúng mã; lỗi bất ngờ → 500, chi tiết chỉ ghi log. */
export function handleError(error: Error, c: Context) {
  if (error instanceof AppError) {
    return c.json(errorBody(error.code, error.message, error.fields), error.status)
  }
  if (isAiError(error)) {
    logAiError(error)
    return c.json(errorBody(error.code, error.message), AI_STATUS[error.code])
  }
  // Hono ném HTTPException (ví dụ JSON hỏng); giữ mã trạng thái nhưng dùng thông báo tiếng Việt.
  const status = 'status' in error && typeof error.status === 'number' ? error.status : 500
  if (status === 400) {
    return c.json(
      errorBody('bad_request', 'Yêu cầu không đọc được. Kiểm tra lại dữ liệu gửi lên.'),
      400,
    )
  }
  // Middleware CSRF chặn biểu mẫu gửi từ trang khác (hoặc mở ứng dụng bằng địa chỉ chưa khai báo).
  if (status === 403) return c.json(errorBody('forbidden', FOREIGN_ORIGIN_MESSAGE), 403)
  if (status === 413) return c.json(errorBody('too_large', TOO_LARGE_MESSAGE), 413)
  console.error('[lỗi máy chủ]', loggable(error))
  return c.json(errorBody('internal', 'Có lỗi không mong muốn. Bấm lại để thử lần nữa.'), 500)
}

export function handleNotFound(c: Context) {
  return c.json(errorBody('not_found', 'Không tìm thấy địa chỉ này.'), 404)
}
