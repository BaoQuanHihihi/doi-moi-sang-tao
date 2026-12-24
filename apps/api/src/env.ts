/**
 * Đọc và kiểm tra biến môi trường (docs/02 §3).
 * `.env` nằm ở gốc repo; biến đã có sẵn trong môi trường luôn được ưu tiên hơn `.env`.
 */
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveAiMode } from '@dvs/ai/mode'
import { type AiMode, DEMO_EMAIL } from '@dvs/shared'
import { z } from 'zod'

/** Thư mục gốc của repo (apps/api/src → lên 3 cấp). */
export const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url))

const DEFAULT_PORT = 8787
const MAX_PORT = 65535
const MIN_SECRET_LENGTH = 32
const SECRET_BYTES = 32

/** Sinh chuỗi ngẫu nhiên dùng làm BETTER_AUTH_SECRET (43 ký tự, an toàn cho URL). */
export function generateSecret(): string {
  return randomBytes(SECRET_BYTES).toString('base64url')
}

/** Ô trống (`KEY=`) coi như chưa đặt, để `.default()` và `.optional()` bên trong có tác dụng. */
const fromEnv = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema,
  )

const booleanText = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.enum(['true', 'false', '1', '0']))
  .transform((value) => value === 'true' || value === '1')

const originText = z
  .url('phải là một địa chỉ URL, ví dụ http://localhost:5173')
  .transform((value) => new URL(value).origin)

const text = (fallback: string) => fromEnv(z.string().trim().min(1).default(fallback))

/** Danh sách email cách nhau bằng dấu phẩy. Tài khoản demo ai cũng vào được nên không được miễn giới hạn. */
const unlimitedEmails = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter((email) => email !== ''),
  )
  .pipe(
    z.array(
      z
        .email('phải là danh sách email cách nhau bằng dấu phẩy')
        .refine((email) => email !== DEMO_EMAIL, 'không được chứa tài khoản demo dùng chung'),
    ),
  )

const RawEnvSchema = z.object({
  NODE_ENV: fromEnv(z.enum(['development', 'production', 'test']).default('development')),
  ANTHROPIC_API_KEY: fromEnv(z.string().trim().optional()),
  GEMINI_API_KEY: fromEnv(z.string().trim().optional()),
  AI_PROVIDER: fromEnv(z.enum(['claude', 'gemini']).optional()),
  AI_FORCE_MOCK: fromEnv(booleanText.default(false)),
  CLAUDE_MODEL: text('claude-sonnet-5-5'),
  CLAUDE_MODEL_FAST: text('claude-haiku-5-5'),
  GEMINI_MODEL: text('gemini-3.8-flash'),
  GEMINI_MODEL_FAST: text('gemini-3.5-flash-lite'),
  /** `true` khi ứng dụng chỉ được truy cập qua một reverse proxy có ghi X-Forwarded-For. */
  TRUST_PROXY: fromEnv(booleanText.default(false)),
  AI_RATE_LIMIT_PER_HOUR: fromEnv(z.coerce.number().int().min(1).default(60)),
  /** Tài khoản không bị giới hạn lượt AI, ví dụ của nhóm phát triển. */
  AI_UNLIMITED_EMAILS: fromEnv(unlimitedEmails.default([])),
  MOCK_LATENCY_MS: fromEnv(z.coerce.number().int().min(0).default(1200)),
  PORT: fromEnv(z.coerce.number().int().min(1).max(MAX_PORT).default(DEFAULT_PORT)),
  WEB_ORIGIN: fromEnv(originText.default('http://localhost:5173')),
  DATABASE_URL: text('file:./apps/api/data/app.db'),
  /** Token của CSDL libSQL từ xa (Turso); file cục bộ không cần. */
  DATABASE_AUTH_TOKEN: fromEnv(z.string().trim().optional()),
  BETTER_AUTH_SECRET: fromEnv(
    z
      .string()
      .trim()
      .min(MIN_SECRET_LENGTH, `phải dài ít nhất ${MIN_SECRET_LENGTH} ký tự`)
      .optional(),
  ),
  /** Để trống = http://localhost:PORT (địa chỉ mở ứng dụng khi chạy production). */
  BETTER_AUTH_URL: fromEnv(originText.optional()),
})

/** Biến môi trường đã kiểm tra và chuẩn hóa. */
export interface Env {
  nodeEnv: 'development' | 'production' | 'test'
  anthropicApiKey: string | undefined
  geminiApiKey: string | undefined
  aiProvider: 'claude' | 'gemini' | undefined
  aiForceMock: boolean
  claudeModel: string
  claudeModelFast: string
  geminiModel: string
  geminiModelFast: string
  aiRateLimitPerHour: number
  /** Email (chữ thường) không bị giới hạn lượt AI. */
  aiUnlimitedEmails: readonly string[]
  trustProxy: boolean
  mockLatencyMs: number
  port: number
  webOrigin: string
  /** Địa chỉ libSQL đã đổi đường dẫn tương đối của `file:` thành tuyệt đối (theo gốc repo). */
  databaseUrl: string
  databaseAuthToken: string | undefined
  betterAuthSecret: string
  /** `true` khi thiếu BETTER_AUTH_SECRET nên đã sinh tạm (chỉ ở dev/test). */
  betterAuthSecretGenerated: boolean
  betterAuthUrl: string
}

/** Lỗi cấu hình: thông báo tiếng Việt, liệt kê từng biến sai. */
export class EnvError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'EnvError'
  }
}

/** Đổi `file:./đường/dẫn` tương đối thành tuyệt đối theo gốc repo; địa chỉ khác giữ nguyên. */
export function resolveDatabaseUrl(url: string, root: string = REPO_ROOT): string {
  const prefix = 'file:'
  if (!url.startsWith(prefix)) return url
  const path = url.slice(prefix.length)
  if (path === '' || path.startsWith(':') || path.startsWith('//')) return url
  return `${prefix}${isAbsolute(path) ? path : resolve(root, path)}`
}

/** CSDL qua mạng có mã hóa (Turso) luôn đòi token; `http:` là máy chủ libSQL chạy thử tại chỗ. */
const needsAuthToken = (url: string): boolean => /^(libsql|https|wss):/i.test(url)

/** Kiểm tra bảng biến thô (thường là `process.env`) và trả về `Env` chuẩn hóa. */
export function parseEnv(
  source: Record<string, string | undefined>,
  options: { makeSecret?: () => string } = {},
): Env {
  const parsed = RawEnvSchema.safeParse(source)
  if (!parsed.success) {
    const lines = parsed.error.issues.map(
      (issue) => `  - ${issue.path.join('.')}: ${issue.message}`,
    )
    throw new EnvError(`Cấu hình .env không hợp lệ:\n${lines.join('\n')}`)
  }
  const raw = parsed.data

  if (needsAuthToken(raw.DATABASE_URL) && raw.DATABASE_AUTH_TOKEN === undefined) {
    throw new EnvError(
      'Thiếu DATABASE_AUTH_TOKEN. DATABASE_URL đang trỏ tới CSDL từ xa (Turso) nên cần token truy cập.',
    )
  }

  let secret = raw.BETTER_AUTH_SECRET
  let generated = false
  if (secret === undefined) {
    if (raw.NODE_ENV === 'production') {
      throw new EnvError(
        'Thiếu BETTER_AUTH_SECRET. Chạy `pnpm gen:secret` và dán kết quả vào file .env.',
      )
    }
    secret = (options.makeSecret ?? generateSecret)()
    generated = true
  }

  return {
    nodeEnv: raw.NODE_ENV,
    anthropicApiKey: raw.ANTHROPIC_API_KEY,
    geminiApiKey: raw.GEMINI_API_KEY,
    aiProvider: raw.AI_PROVIDER,
    aiForceMock: raw.AI_FORCE_MOCK,
    claudeModel: raw.CLAUDE_MODEL,
    claudeModelFast: raw.CLAUDE_MODEL_FAST,
    geminiModel: raw.GEMINI_MODEL,
    geminiModelFast: raw.GEMINI_MODEL_FAST,
    aiRateLimitPerHour: raw.AI_RATE_LIMIT_PER_HOUR,
    aiUnlimitedEmails: raw.AI_UNLIMITED_EMAILS,
    trustProxy: raw.TRUST_PROXY,
    mockLatencyMs: raw.MOCK_LATENCY_MS,
    port: raw.PORT,
    webOrigin: raw.WEB_ORIGIN,
    databaseUrl: resolveDatabaseUrl(raw.DATABASE_URL),
    databaseAuthToken: raw.DATABASE_AUTH_TOKEN,
    betterAuthSecret: secret,
    betterAuthSecretGenerated: generated,
    betterAuthUrl: raw.BETTER_AUTH_URL ?? `http://localhost:${raw.PORT}`,
  }
}

/** Chọn chế độ AI (docs/02 §3): một nguồn duy nhất ở packages/ai, dùng lại ở đây. */
export { type AiModeInput, resolveAiMode } from '@dvs/ai/mode'

/** Thông tin chế độ AI để trả cho `/api/health` (không chứa key). */
export interface AiInfo {
  mode: AiMode
  model: string
  fastModel: string
}

/** Tên model đang dùng theo chế độ AI; chế độ mock ghi `mock`. */
export function describeAi(env: Env): AiInfo {
  const mode = resolveAiMode(env)
  if (mode === 'claude') return { mode, model: env.claudeModel, fastModel: env.claudeModelFast }
  if (mode === 'gemini') return { mode, model: env.geminiModel, fastModel: env.geminiModelFast }
  return { mode, model: 'mock', fastModel: 'mock' }
}

/** Một dòng log chế độ AI lúc khởi động. Không bao giờ chứa key. */
export function formatAiModeLog(env: Env): string {
  const info = describeAi(env)
  if (info.mode !== 'mock') return `AI mode: ${info.mode} (${info.model} / ${info.fastModel})`
  const reason = env.aiForceMock ? 'AI_FORCE_MOCK=true' : 'chưa có API key'
  return `AI mode: mock (${reason})`
}

/** Nạp `.env` ở gốc repo vào `process.env` (không ghi đè biến đã có). Thiếu file thì bỏ qua. */
export function loadEnvFile(path: string = resolve(REPO_ROOT, '.env')): void {
  if (existsSync(path)) process.loadEnvFile(path)
}

let cached: Env | undefined

/**
 * Env của tiến trình hiện tại: nạp `.env` rồi kiểm tra. Chỉ chạy một lần.
 * Không chạy lúc import để test không đọc `.env` thật.
 */
export function getEnv(): Env {
  if (!cached) {
    loadEnvFile()
    cached = parseEnv(process.env)
  }
  return cached
}

/** Cảnh báo khi đang dùng khóa tạm (chỉ máy chủ cần, vì phiên đăng nhập phụ thuộc khóa này). */
export function warnIfTemporarySecret(env: Env): void {
  if (!env.betterAuthSecretGenerated) return
  console.warn(
    '[cảnh báo] Chưa có BETTER_AUTH_SECRET: đã sinh khóa tạm, phiên đăng nhập sẽ mất khi khởi động lại. ' +
      'Chạy `pnpm gen:secret` và dán vào file .env.',
  )
}
