import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/libsql/migrator'
import { getEnv } from '../env'
import { createDb, type Db } from './client'

/** Thư mục migration do drizzle-kit sinh (apps/api/drizzle). */
export const MIGRATIONS_FOLDER = fileURLToPath(new URL('../../drizzle', import.meta.url))

/** Áp dụng mọi migration chưa chạy. */
export async function runMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER })
}

/** Chạy trực tiếp: `pnpm db:migrate`. */
async function main(): Promise<void> {
  const env = getEnv()
  const { db, client } = createDb(env.databaseUrl, env.databaseAuthToken)
  try {
    await runMigrations(db)
    console.log('Đã áp dụng migration cho CSDL.')
  } finally {
    client.close()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error('Migration thất bại:', error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
