/**
 * Địa chỉ người gọi cho bộ giới hạn đăng nhập của Better Auth. Không có nó thì mọi người dùng chung một hạn
 * mức, một người thử mật khẩu liên tục sẽ làm người khác không đăng nhập được.
 * Sau reverse proxy thì kết nối luôn đến từ proxy: khai báo `TRUST_PROXY=true` để đọc địa chỉ proxy ghi.
 */
import { isIP } from 'node:net'

export const CLIENT_IP_HEADER = 'x-dvs-client-ip'

/** Phần `env` mà @hono/node-server truyền vào; vắng khi gọi ứng dụng trực tiếp trong test. */
interface NodeBindings {
  incoming?: { socket?: { remoteAddress?: string | undefined } }
}

/** Mục cuối của X-Forwarded-For là mục do proxy đứng ngay trước ghi; các mục trước người gọi tự đặt được. */
function forwardedIp(headers: Headers): string | undefined {
  const last = headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
  return last && isIP(last) !== 0 ? last : undefined
}

/** Ghi đè header bằng địa chỉ đã xác định; giá trị người gọi tự gửi luôn bị bỏ. */
export function withClientIp(request: Request, env: unknown, trustProxy = false): Request {
  const headers = new Headers(request.headers)
  headers.delete(CLIENT_IP_HEADER)
  const socketIp = (env as NodeBindings | undefined)?.incoming?.socket?.remoteAddress
  const address = (trustProxy ? forwardedIp(headers) : undefined) ?? socketIp
  if (address) headers.set(CLIENT_IP_HEADER, address)
  return new Request(request, { headers })
}
