import { serve } from '@hono/node-server'
import { app } from './app'

const DEFAULT_PORT = 8787
const MAX_PORT = 65535

/** Đọc cổng từ biến PORT; thiếu thì dùng mặc định, sai định dạng thì dừng ngay. */
function resolvePort(raw: string | undefined): number {
  if (raw === undefined || raw === '') return DEFAULT_PORT
  const port = Number(raw)
  if (!Number.isInteger(port) || port < 1 || port > MAX_PORT) {
    throw new Error(`PORT không hợp lệ: "${raw}" (cần số nguyên từ 1 đến ${MAX_PORT})`)
  }
  return port
}

serve({ fetch: app.fetch, port: resolvePort(process.env.PORT) }, (info) => {
  console.log(`API đang chạy tại http://localhost:${info.port}`)
})
