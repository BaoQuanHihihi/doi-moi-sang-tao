import { dirname, resolve } from 'node:path'
import { type AiProvider, createAiProvider } from '@dvs/ai'
import { type Auth, createAuth } from './auth'
import { createDb, type Db, databaseFilePath } from './db/client'
import { type Env, REPO_ROOT } from './env'

/** Các thành phần dùng chung của máy chủ: env, CSDL, xác thực, AI, nơi lưu file tải lên. */
export interface Runtime {
  env: Env
  db: Db
  auth: Auth
  ai: AiProvider
  /** Thư mục `uploads/` nằm cạnh file CSDL (mặc định apps/api/data/uploads). */
  uploadsDir: string
  /** Đóng kết nối CSDL (dùng khi tắt máy chủ hoặc cuối test). */
  close: () => void
}

/** Phần của `Runtime` mà các route cần. */
export type AppDeps = Omit<Runtime, 'close'>

function uploadsDirFor(databaseUrl: string): string {
  const file = databaseFilePath(databaseUrl)
  return resolve(file ? dirname(file) : resolve(REPO_ROOT, 'apps/api/data'), 'uploads')
}

/** `overrides.ai` để test thay lớp AI. */
export function createRuntime(env: Env, overrides: { ai?: AiProvider } = {}): Runtime {
  const { db, client } = createDb(env.databaseUrl, env.databaseAuthToken)
  return {
    env,
    db,
    auth: createAuth(env, db),
    ai: overrides.ai ?? createAiProvider(env),
    uploadsDir: uploadsDirFor(env.databaseUrl),
    close: () => client.close(),
  }
}
