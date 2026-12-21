/**
 * Việt hóa lỗi của Better Auth. Giữ nguyên `{ code, message }` ở gốc (client của Better Auth đọc ở đó)
 * và thêm `error: { code, message }` để khớp định dạng lỗi chung của API.
 */
const GENERIC = 'Không xử lý được yêu cầu đăng nhập. Bấm lại để thử lần nữa.'

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Email hoặc mật khẩu chưa đúng.',
  INVALID_PASSWORD: 'Mật khẩu chưa đúng.',
  INVALID_EMAIL: 'Địa chỉ email chưa hợp lệ.',
  PASSWORD_TOO_SHORT: 'Mật khẩu cần có ít nhất 8 ký tự.',
  PASSWORD_TOO_LONG: 'Mật khẩu quá dài.',
  USER_ALREADY_EXISTS: 'Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    'Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.',
  USER_NOT_FOUND: 'Không tìm thấy tài khoản này.',
  SESSION_EXPIRED: 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.',
  INVALID_ORIGIN: 'Yêu cầu đến từ địa chỉ không được phép.',
  MISSING_OR_NULL_ORIGIN: 'Yêu cầu đến từ địa chỉ không được phép.',
  VALIDATION_ERROR: 'Dữ liệu chưa hợp lệ. Kiểm tra lại họ tên, email và mật khẩu.',
  FIELD_NOT_ALLOWED: 'Dữ liệu chưa hợp lệ. Kiểm tra lại họ tên, email và mật khẩu.',
  MISSING_FIELD: 'Dữ liệu chưa hợp lệ. Kiểm tra lại họ tên, email và mật khẩu.',
  BODY_MUST_BE_AN_OBJECT: 'Yêu cầu không đọc được. Kiểm tra lại dữ liệu gửi lên.',
}

const RATE_LIMIT_MESSAGE = 'Bạn thử quá nhiều lần. Chờ một lúc rồi thử lại.'

function isJson(response: Response): boolean {
  return response.headers.get('content-type')?.includes('application/json') ?? false
}

/** Đổi phản hồi lỗi (status ≥ 400) của Better Auth sang tiếng Việt; phản hồi thành công giữ nguyên. */
export async function localizeAuthResponse(response: Response): Promise<Response> {
  if (response.status < 400) return response

  let code = 'AUTH_ERROR'
  if (isJson(response)) {
    const body: unknown = await response
      .clone()
      .json()
      .catch(() => null)
    if (body && typeof body === 'object' && 'code' in body && typeof body.code === 'string') {
      code = body.code
    }
  }
  const message = response.status === 429 ? RATE_LIMIT_MESSAGE : (MESSAGES[code] ?? GENERIC)

  const headers = new Headers(response.headers)
  headers.set('content-type', 'application/json')
  headers.delete('content-length')
  const body = { code, message, error: { code: code.toLowerCase(), message } }
  return new Response(JSON.stringify(body), { status: response.status, headers })
}
