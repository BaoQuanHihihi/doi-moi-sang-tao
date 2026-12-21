/** Better Auth: đăng nhập email + mật khẩu, phiên lưu trong CSDL, cookie httpOnly. */
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import type { Db } from './db/client'
import * as schema from './db/schema'
import type { Env } from './env'

/** Độ dài mật khẩu tối thiểu (F01). */
export const MIN_PASSWORD_LENGTH = 8

export function createAuth(
  env: Pick<Env, 'betterAuthSecret' | 'betterAuthUrl' | 'webOrigin'>,
  db: Db,
) {
  return betterAuth({
    baseURL: env.betterAuthUrl,
    secret: env.betterAuthSecret,
    trustedOrigins: [...new Set([env.webOrigin, env.betterAuthUrl])],
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      autoSignIn: true,
    },
    advanced: {
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax', path: '/' },
      // Better Auth tự tắt kiểm tra Origin khi NODE_ENV=test; bật tường minh để test đúng như production.
      disableOriginCheck: false,
      disableCSRFCheck: false,
    },
  })
}

export type Auth = ReturnType<typeof createAuth>
export type AuthUser = Auth['$Infer']['Session']['user']
