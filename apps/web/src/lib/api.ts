/** Gọi API: `client` (Hono RPC, có kiểu đường dẫn) + `request` (đổi lỗi, kiểm tra phản hồi bằng Zod). */
import type { AppType } from '@dvs/api'
import { hc } from 'hono/client'
import type { z } from 'zod'
import { errorFromResponse, invalidResponseError, isAbort, networkError } from './errors'

export const { api: client } = hc<AppType>('/', { init: { credentials: 'include' } })

interface JsonResponse {
  ok: boolean
  status: number
  json(): Promise<unknown>
}

/**
 * Chờ một lời gọi `client` rồi trả dữ liệu đã kiểm tra bằng schema.
 * Mọi thất bại (mất mạng, lỗi HTTP, dữ liệu sai dạng) đều ném `ApiError` với thông báo tiếng Việt.
 *
 * @example request(client.dashboard.$get(), DashboardSchema)
 */
export async function request<S extends z.ZodType>(
  call: Promise<JsonResponse>,
  schema: S,
): Promise<z.output<S>> {
  const response = await call.catch((error: unknown) => {
    throw isAbort(error) ? error : networkError()
  })
  if (!response.ok) throw await errorFromResponse(response)
  const parsed = schema.safeParse(await response.json().catch(() => undefined))
  if (!parsed.success) {
    console.error('Phản hồi API sai định dạng', parsed.error.issues)
    throw invalidResponseError()
  }
  return parsed.data
}
