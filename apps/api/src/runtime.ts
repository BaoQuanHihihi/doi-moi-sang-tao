import { type Auth, createAuth } from './auth'
import { createDb, type Db } from './db/client'
import type { Env } from './env'

/** Các thành phần dùng chung của máy chủ: env, CSDL, xác thực. */
export interface Runtime {
  env: Env
  db: Db
  auth: Auth
  /** Đóng kết nối CSDL (dùng khi tắt máy chủ hoặc cuối test). */
  close: () => void
}

export function createRuntime(env: Env): Runtime {
  const { db, client } = createDb(env.databaseUrl)
  return { env, db, auth: createAuth(env, db), close: () => client.close() }
}
