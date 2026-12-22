/** Tài khoản demo (F01): đăng nhập một chạm, không có mật khẩu công khai. */
import { createHmac } from 'node:crypto'
import type { Auth } from '../auth'

export const DEMO_EMAIL = 'demo@devuasuc.vn'
export const DEMO_NAME = 'Cô Thu Hà (demo)'

/** Tài khoản demo được xem thêm kho câu mẫu và khôi phục dữ liệu. */
export const isDemoUser = (user: { email: string }): boolean => user.email === DEMO_EMAIL

/** Mật khẩu của tài khoản demo suy ra từ BETTER_AUTH_SECRET nên không ai biết ngoài máy chủ. */
function demoPassword(secret: string): string {
  return createHmac('sha256', secret).update('de-vua-suc:demo-account').digest('base64url')
}

/** Tìm tài khoản demo, tạo nếu chưa có. Trả về mã người dùng. */
export async function ensureDemoUser(auth: Auth, secret: string): Promise<string> {
  const ctx = await auth.$context
  const found = await ctx.internalAdapter.findUserByEmail(DEMO_EMAIL)
  if (found) return found.user.id

  const user = await ctx.internalAdapter.createUser(
    {
      email: DEMO_EMAIL,
      name: DEMO_NAME,
      emailVerified: true,
    },
    { method: 'email-password' },
  )
  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: 'credential',
    accountId: user.id,
    password: await ctx.password.hash(demoPassword(secret)),
  })
  return user.id
}

/**
 * Đăng nhập tài khoản demo và trả về phản hồi của Better Auth (chứa Set-Cookie).
 * Nếu khóa bí mật đã đổi (mật khẩu suy ra không còn khớp) thì đặt lại mật khẩu rồi thử lần nữa.
 */
export async function signInDemo(auth: Auth, secret: string, headers: Headers): Promise<Response> {
  const userId = await ensureDemoUser(auth, secret)
  const body = { email: DEMO_EMAIL, password: demoPassword(secret) }
  // `asResponse` trả về cả phản hồi lỗi (401) thay vì ném ngoại lệ.
  const attempt = () => auth.api.signInEmail({ body, headers, asResponse: true })

  const first = await attempt()
  if (first.status !== 401) return first

  const ctx = await auth.$context
  await ctx.internalAdapter.updatePassword(userId, await ctx.password.hash(body.password))
  return await attempt()
}
