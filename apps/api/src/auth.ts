/** Better Auth: đăng nhập email + mật khẩu, phiên lưu trong CSDL, cookie httpOnly. */
import { AddressTermSchema, DEFAULT_ADDRESS_TERM, PASSWORD_MIN, TutorNameSchema } from '@dvs/shared'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError } from 'better-auth/api'
import type { Db } from './db/client'
import * as schema from './db/schema'
import type { Env } from './env'
import { CLIENT_IP_HEADER } from './lib/clientIp'

/** Better Auth nhận mọi chuỗi làm tên; kiểm tra bằng cùng schema với biểu mẫu trước khi ghi. */
function withValidName<T extends { name?: string | undefined }>(user: T): { data: T } {
  if (user.name === undefined) return { data: user }
  const name = TutorNameSchema.safeParse(user.name)
  if (!name.success) throw new APIError('BAD_REQUEST', { code: 'VALIDATION_ERROR' })
  return { data: { ...user, name: name.data } }
}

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
      minPasswordLength: PASSWORD_MIN,
      autoSignIn: true,
    },
    user: {
      additionalFields: {
        /** Xưng hô mặc định trong báo cáo (F16); gia sư sửa ở trang Cài đặt. */
        addressTerm: {
          type: [...AddressTermSchema.options],
          required: false,
          defaultValue: DEFAULT_ADDRESS_TERM,
          validator: { input: AddressTermSchema },
        },
      },
    },
    databaseHooks: {
      user: {
        create: { before: async (user) => withValidName(user) },
        update: { before: async (user) => withValidName(user) },
      },
    },
    advanced: {
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax', path: '/' },
      ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
      // Better Auth tự tắt kiểm tra Origin khi NODE_ENV=test; bật tường minh để test đúng như production.
      disableOriginCheck: false,
      disableCSRFCheck: false,
    },
  })
}

export type Auth = ReturnType<typeof createAuth>
export type AuthUser = Auth['$Infer']['Session']['user']
