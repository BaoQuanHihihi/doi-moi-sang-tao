/** Tài khoản demo (F01): đăng nhập một chạm và khôi phục dữ liệu mẫu. */
import { Hono } from 'hono'
import { withClientIp } from '../lib/clientIp'
import { forbidden } from '../lib/errors'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import type { Runtime } from '../runtime'
import { isDemoUser, signInDemo } from '../services/demo'
import { resetDemoData } from '../services/demoData'

const DEMO_ONLY = 'Chỉ tài khoản dùng thử mới khôi phục được dữ liệu mẫu.'

export function demoRoutes({ env, db, auth }: Pick<Runtime, 'env' | 'db' | 'auth'>) {
  return new Hono<{ Variables: AuthVariables }>()
    .post('/login', async (c) => {
      const { headers } = withClientIp(c.req.raw, c.env, env.trustProxy)
      const response = await signInDemo(auth, env.betterAuthSecret, headers)
      for (const cookie of response.headers.getSetCookie()) {
        c.header('Set-Cookie', cookie, { append: true })
      }
      const { user } = (await response.json()) as {
        user: { id: string; name: string; email: string }
      }
      return c.json({ user: { id: user.id, name: user.name, email: user.email } }, 200)
    })
    .post('/reset', requireAuth(auth), async (c) => {
      const user = c.get('user')
      if (!isDemoUser(user)) throw forbidden(DEMO_ONLY)
      return c.json({ ok: true as const, ...(await resetDemoData(db, user.id)) }, 200)
    })
}
