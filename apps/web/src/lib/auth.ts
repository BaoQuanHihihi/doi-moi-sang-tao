/** Phiên đăng nhập của gia sư (Better Auth, cookie httpOnly). */
import type { Auth } from '@dvs/api/auth'
import { type SignIn, type SignUp, type Tutor, type TutorProfile, TutorSchema } from '@dvs/shared'
import { queryOptions } from '@tanstack/react-query'
import { inferAdditionalFields } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { client } from './api'
import { ApiError, errorFromResponse, invalidResponseError, networkError } from './errors'

const authClient = createAuthClient({ plugins: [inferAdditionalFields<Auth>()] })

interface AuthResult<T> {
  data: T | null
  error: { status: number; code?: string | undefined; message?: string | undefined } | null
}

/** Better Auth trả `{ data, error }` hoặc ném TypeError khi mất mạng; đổi về một kiểu lỗi chung. */
async function unwrap<T>(call: Promise<AuthResult<T>>): Promise<T | null> {
  const { data, error } = await call.catch(() => {
    throw networkError()
  })
  if (!error) return data
  if (!error.message || error.status === 0 || error.status >= 502) throw networkError()
  throw new ApiError(error.status, error.code?.toLowerCase() ?? 'auth_error', error.message)
}

export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: async (): Promise<Tutor | null> => {
    const session = await unwrap(authClient.getSession())
    if (!session) return null
    const tutor = TutorSchema.safeParse(session.user)
    if (!tutor.success) throw invalidResponseError()
    return tutor.data
  },
  staleTime: 5 * 60 * 1000,
})

export const signIn = (input: SignIn) => unwrap(authClient.signIn.email(input))
export const signUp = (input: SignUp) => unwrap(authClient.signUp.email(input))
export const signOut = () => unwrap(authClient.signOut())
export const updateProfile = (input: TutorProfile) => unwrap(authClient.updateUser(input))

/** Vào tài khoản dùng thử (F01). Chỉ cần cookie phiên nên không đọc thân phản hồi. */
export async function signInDemo(): Promise<void> {
  const response = await client.demo.login.$post().catch(() => {
    throw networkError()
  })
  if (!response.ok) throw await errorFromResponse(response)
}
