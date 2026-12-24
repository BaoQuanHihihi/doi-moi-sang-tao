import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from './schema'

export type Db = ReturnType<typeof createDb>['db']

const FILE_PREFIX = 'file:'

/** Chờ khóa tối đa chừng này khi tiến trình khác (ví dụ `pnpm db:seed`) đang ghi cùng file. */
const BUSY_TIMEOUT_MS = 5000

/** Đường dẫn file của địa chỉ `file:`; `undefined` với CSDL trong bộ nhớ hoặc từ xa. */
export function databaseFilePath(url: string): string | undefined {
  if (!url.startsWith(FILE_PREFIX)) return undefined
  const path = url.slice(FILE_PREFIX.length)
  return path === '' || path.startsWith(':') ? undefined : path
}

/** Tạo thư mục chứa file DB nếu chưa có. */
function ensureDataDir(url: string): void {
  const path = databaseFilePath(url)
  if (path) mkdirSync(dirname(path), { recursive: true })
}

/** Mở kết nối libSQL theo `DATABASE_URL` (file cục bộ, hoặc Turso kèm `authToken`) và bật khóa ngoại (để xóa dây chuyền hoạt động). */
export function createDb(url: string, authToken?: string) {
  ensureDataDir(url)
  const client = createClient({ url, authToken, timeout: BUSY_TIMEOUT_MS })
  const db = drizzle(client, { schema })
  return { db, client }
}
