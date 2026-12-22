/**
 * Máy chủ cho E2E: bản production thật (một cổng), chế độ mock, CSDL tạm đã migrate và seed.
 * Không đụng tới dữ liệu và `.env` của người dùng: mọi biến quan trọng đều đặt sẵn ở đây.
 */
import { execFileSync, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BASE_URL, PORT } from './env'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const dataDir = mkdtempSync(join(tmpdir(), 'dvs-e2e-'))

const env = {
  ...process.env,
  NODE_ENV: 'production',
  AI_FORCE_MOCK: 'true',
  // Đặt rỗng để giá trị trong `.env` (nếu có) không chen vào.
  ANTHROPIC_API_KEY: '',
  GEMINI_API_KEY: '',
  DATABASE_URL: `file:${join(dataDir, 'app.db')}`,
  BETTER_AUTH_SECRET: randomBytes(32).toString('base64url'),
  PORT: String(PORT),
  WEB_ORIGIN: BASE_URL,
  BETTER_AUTH_URL: BASE_URL,
  MOCK_LATENCY_MS: '600',
  AI_RATE_LIMIT_PER_HOUR: '10000',
}

const removeData = () => rmSync(dataDir, { recursive: true, force: true })
process.on('exit', removeData)

for (const script of ['db:migrate', 'db:seed']) {
  execFileSync('pnpm', [script], { cwd: ROOT, env, stdio: 'inherit' })
}

const server = spawn(process.execPath, ['--import', 'tsx', 'src/index.ts'], {
  cwd: join(ROOT, 'apps/api'),
  env,
  stdio: 'inherit',
})
server.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.kill(signal))
}
