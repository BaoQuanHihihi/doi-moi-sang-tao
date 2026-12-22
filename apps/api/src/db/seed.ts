import { fileURLToPath } from 'node:url'
import { DEMO_EMAIL } from '@dvs/shared'
import { getEnv } from '../env'
import { createRuntime } from '../runtime'
import { ensureDemoUser } from '../services/demo'
import { resetDemoData } from '../services/demoData'

/**
 * `pnpm db:seed`: tạo tài khoản demo nếu chưa có, rồi xóa và tạo lại toàn bộ dữ liệu của tài khoản đó.
 * Chạy bao nhiêu lần cũng ra cùng một kết quả; không đụng tới tài khoản khác.
 */
async function main(): Promise<void> {
  const runtime = createRuntime(getEnv())
  try {
    const tutorId = await ensureDemoUser(runtime.auth, runtime.env.betterAuthSecret)
    const counts = await resetDemoData(runtime.db, tutorId)
    console.log(
      `Đã nạp dữ liệu demo cho ${DEMO_EMAIL}: ${counts.students} học sinh, ${counts.exams} đề, ${counts.reports} báo cáo.`,
    )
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
