import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from './schema'

export type Db = ReturnType<typeof createDb>['db']

const FILE_PREFIX = 'file:'

/** Tạo thư mục chứa file DB nếu chưa có (chỉ với địa chỉ `file:` dạng đường dẫn). */
function ensureDataDir(url: string): void {
  if (!url.startsWith(FILE_PREFIX)) return
  const path = url.slice(FILE_PREFIX.length)
  if (path === '' || path.startsWith(':')) return
  mkdirSync(dirname(path), { recursive: true })
}

/** Mở kết nối libSQL theo `DATABASE_URL` và bật khóa ngoại (để xóa dây chuyền hoạt động). */
export function createDb(url: string) {
  ensureDataDir(url)
  const client = createClient({ url })
  const db = drizzle(client, { schema })
  return { db, client }
}
