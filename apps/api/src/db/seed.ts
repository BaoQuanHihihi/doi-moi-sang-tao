import { fileURLToPath } from 'node:url'
import { getEnv } from '../env'
import { createRuntime } from '../runtime'
import { DEMO_EMAIL, ensureDemoUser } from '../services/demo'

/**
 * Seed tạm thời: chỉ tạo tài khoản demo (idempotent).
 * Bước 8 sẽ nạp đủ học sinh, đề và báo cáo mẫu.
 */
async function main(): Promise<void> {
  const runtime = createRuntime(getEnv())
  try {
    await ensureDemoUser(runtime.auth, runtime.env.betterAuthSecret)
    console.log(`Đã có tài khoản demo: ${DEMO_EMAIL}`)
  } finally {
    runtime.close()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error('Seed thất bại:', error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
