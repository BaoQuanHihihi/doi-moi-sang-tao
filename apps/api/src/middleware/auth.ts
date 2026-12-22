import { createMiddleware } from 'hono/factory'
import type { Auth, AuthUser } from '../auth'
import { unauthorized } from '../lib/errors'

/** Biến đặt vào context bởi `requireAuth`. */
export interface AuthVariables {
  user: AuthUser
}

/** Chặn yêu cầu chưa đăng nhập (401) và đặt gia sư hiện tại vào `c.get('user')`. */
export function requireAuth(auth: Auth) {
  return createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    // Hai nhóm route cùng gắn vào một tiền tố (/students) thì chỉ cần tra phiên một lần.
    if (c.get('user')) return next()
    const session = await auth.api.getSession({ headers: c.req.raw.headers })
    if (!session) throw unauthorized()
    c.set('user', session.user)
    await next()
  })
}
