import { DEMO_EMAIL } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import {
  describeAi,
  EnvError,
  formatAiModeLog,
  parseEnv,
  resolveAiMode,
  resolveDatabaseUrl,
} from './env'

const SECRET = 'x'.repeat(40)
const base = { BETTER_AUTH_SECRET: SECRET }

function modeOf(vars: Record<string, string>) {
  return resolveAiMode(parseEnv({ ...base, ...vars }))
}

describe('resolveAiMode (docs/02 §3)', () => {
  test('không có key nào → mock', () => {
    expect(modeOf({})).toBe('mock')
    expect(modeOf({ ANTHROPIC_API_KEY: '', GEMINI_API_KEY: '  ' })).toBe('mock')
  })

  test('chỉ có key Claude → claude, bỏ qua AI_PROVIDER', () => {
    expect(modeOf({ ANTHROPIC_API_KEY: 'sk-a' })).toBe('claude')
    expect(modeOf({ ANTHROPIC_API_KEY: 'sk-a', AI_PROVIDER: 'gemini' })).toBe('claude')
  })

  test('chỉ có key Gemini → gemini', () => {
    expect(modeOf({ GEMINI_API_KEY: 'g-key' })).toBe('gemini')
  })

  test('có cả hai key, không đặt AI_PROVIDER → claude', () => {
    expect(modeOf({ ANTHROPIC_API_KEY: 'sk-a', GEMINI_API_KEY: 'g-key' })).toBe('claude')
  })

  test('có cả hai key → theo AI_PROVIDER', () => {
    const both = { ANTHROPIC_API_KEY: 'sk-a', GEMINI_API_KEY: 'g-key' }
    expect(modeOf({ ...both, AI_PROVIDER: 'gemini' })).toBe('gemini')
    expect(modeOf({ ...both, AI_PROVIDER: 'claude' })).toBe('claude')
  })

  test('AI_FORCE_MOCK ép mock dù có key', () => {
    const both = { ANTHROPIC_API_KEY: 'sk-a', GEMINI_API_KEY: 'g-key' }
    expect(modeOf({ ...both, AI_FORCE_MOCK: 'true' })).toBe('mock')
    expect(modeOf({ ANTHROPIC_API_KEY: 'sk-a', AI_FORCE_MOCK: '1' })).toBe('mock')
    expect(modeOf({ ANTHROPIC_API_KEY: 'sk-a', AI_FORCE_MOCK: 'false' })).toBe('claude')
  })
})

describe('parseEnv', () => {
  test('TRUST_PROXY mặc định tắt, chỉ bật khi khai báo', () => {
    expect(parseEnv({ ...base }).trustProxy).toBe(false)
    expect(parseEnv({ ...base, TRUST_PROXY: 'true' }).trustProxy).toBe(true)
  })

  test('dùng giá trị mặc định khi để trống', () => {
    const env = parseEnv({ ...base, PORT: '', CLAUDE_MODEL: '', WEB_ORIGIN: '' })
    expect(env.port).toBe(8787)
    expect(env.claudeModel).toBe('claude-sonnet-5-5')
    expect(env.claudeModelFast).toBe('claude-haiku-5-5')
    expect(env.geminiModel).toBe('gemini-3.8-flash')
    expect(env.webOrigin).toBe('http://localhost:5173')
    expect(env.aiRateLimitPerHour).toBe(60)
    expect(env.mockLatencyMs).toBe(1200)
    expect(env.aiForceMock).toBe(false)
  })

  test('BETTER_AUTH_URL để trống thì theo PORT, đặt rồi thì giữ nguyên', () => {
    expect(parseEnv(base).betterAuthUrl).toBe('http://localhost:8787')
    expect(parseEnv({ ...base, PORT: '9000' }).betterAuthUrl).toBe('http://localhost:9000')
    const domain = { ...base, PORT: '9000', BETTER_AUTH_URL: 'https://vi-du.vn/' }
    expect(parseEnv(domain).betterAuthUrl).toBe('https://vi-du.vn')
  })

  test('báo lỗi tiếng Việt, nêu rõ biến sai', () => {
    expect(() => parseEnv({ ...base, PORT: 'abc' })).toThrow(EnvError)
    expect(() => parseEnv({ ...base, PORT: '70000' })).toThrow(/PORT/)
    expect(() => parseEnv({ ...base, AI_PROVIDER: 'openai' })).toThrow(/AI_PROVIDER/)
    expect(() => parseEnv({ ...base, AI_FORCE_MOCK: 'maybe' })).toThrow(/AI_FORCE_MOCK/)
    expect(() => parseEnv({ ...base, WEB_ORIGIN: 'không phải url' })).toThrow(/WEB_ORIGIN/)
    expect(() => parseEnv({ BETTER_AUTH_SECRET: 'ngắn quá' })).toThrow(/BETTER_AUTH_SECRET/)
  })

  test('thiếu BETTER_AUTH_SECRET ở dev → sinh khóa tạm', () => {
    const env = parseEnv({}, { makeSecret: () => 'tam-'.repeat(10) })
    expect(env.betterAuthSecretGenerated).toBe(true)
    expect(env.betterAuthSecret).toBe('tam-'.repeat(10))
    expect(parseEnv(base).betterAuthSecretGenerated).toBe(false)
  })

  test('khóa tạm sinh ngẫu nhiên đủ dài và khác nhau mỗi lần', () => {
    const a = parseEnv({}).betterAuthSecret
    const b = parseEnv({}).betterAuthSecret
    expect(a.length).toBeGreaterThanOrEqual(32)
    expect(a).not.toBe(b)
  })

  test('thiếu BETTER_AUTH_SECRET ở production → lỗi, không tự sinh', () => {
    expect(() => parseEnv({ NODE_ENV: 'production' })).toThrow(/gen:secret/)
  })

  test('chuẩn hóa origin (bỏ dấu / cuối)', () => {
    expect(parseEnv({ ...base, WEB_ORIGIN: 'http://localhost:3000/' }).webOrigin).toBe(
      'http://localhost:3000',
    )
  })
})

describe('resolveDatabaseUrl', () => {
  test('đường dẫn tương đối của file: tính theo gốc repo', () => {
    expect(resolveDatabaseUrl('file:./apps/api/data/app.db', '/repo')).toBe(
      'file:/repo/apps/api/data/app.db',
    )
  })

  test('giữ nguyên đường dẫn tuyệt đối và địa chỉ không phải file', () => {
    expect(resolveDatabaseUrl('file:/tmp/a.db', '/repo')).toBe('file:/tmp/a.db')
    expect(resolveDatabaseUrl('libsql://abc.turso.io', '/repo')).toBe('libsql://abc.turso.io')
    expect(resolveDatabaseUrl('file::memory:', '/repo')).toBe('file::memory:')
  })
})

describe('AI_UNLIMITED_EMAILS', () => {
  const emailsOf = (value: string) =>
    parseEnv({ ...base, AI_UNLIMITED_EMAILS: value }).aiUnlimitedEmails

  test('tách theo dấu phẩy, bỏ khoảng trắng, về chữ thường; để trống = không có ai', () => {
    expect(emailsOf(' Lan@Example.com, binh@example.com ,')).toEqual([
      'lan@example.com',
      'binh@example.com',
    ])
    expect(emailsOf('')).toEqual([])
    expect(parseEnv(base).aiUnlimitedEmails).toEqual([])
  })

  test('email sai hoặc tài khoản demo dùng chung → báo lỗi, nêu tên biến', () => {
    expect(() => emailsOf('khong-phai-email')).toThrow(/AI_UNLIMITED_EMAILS/)
    expect(() => emailsOf(DEMO_EMAIL)).toThrow(/AI_UNLIMITED_EMAILS/)
  })
})

describe('CSDL từ xa (Turso)', () => {
  const TURSO_URL = 'libsql://abc.turso.io'

  test('đọc DATABASE_AUTH_TOKEN, bỏ khoảng trắng thừa', () => {
    const env = parseEnv({ ...base, DATABASE_URL: TURSO_URL, DATABASE_AUTH_TOKEN: ' tok ' })
    expect(env.databaseUrl).toBe(TURSO_URL)
    expect(env.databaseAuthToken).toBe('tok')
  })

  test('thiếu token → báo lỗi ngay, nêu tên biến', () => {
    expect(() => parseEnv({ ...base, DATABASE_URL: TURSO_URL })).toThrow(/DATABASE_AUTH_TOKEN/)
    expect(() =>
      parseEnv({ ...base, DATABASE_URL: 'https://abc.turso.io', DATABASE_AUTH_TOKEN: ' ' }),
    ).toThrow(/DATABASE_AUTH_TOKEN/)
  })

  test('file cục bộ không cần token', () => {
    expect(parseEnv(base).databaseAuthToken).toBeUndefined()
  })
})

describe('describeAi và formatAiModeLog', () => {
  test('claude: có tên model, log không chứa key', () => {
    const env = parseEnv({ ...base, ANTHROPIC_API_KEY: 'sk-ant-bi-mat-123' })
    expect(describeAi(env)).toEqual({
      mode: 'claude',
      model: 'claude-sonnet-5-5',
      fastModel: 'claude-haiku-5-5',
    })
    const line = formatAiModeLog(env)
    expect(line).toBe('AI mode: claude (claude-sonnet-5-5 / claude-haiku-5-5)')
    expect(line).not.toContain('bi-mat')
    expect(JSON.stringify(describeAi(env))).not.toContain('bi-mat')
  })

  test('gemini', () => {
    const env = parseEnv({ ...base, GEMINI_API_KEY: 'g-bi-mat' })
    expect(formatAiModeLog(env)).toBe('AI mode: gemini (gemini-3.8-flash / gemini-3.5-flash-lite)')
  })

  test('mock: nêu lý do', () => {
    expect(formatAiModeLog(parseEnv(base))).toBe('AI mode: mock (chưa có API key)')
    const forced = parseEnv({ ...base, ANTHROPIC_API_KEY: 'sk', AI_FORCE_MOCK: 'true' })
    expect(formatAiModeLog(forced)).toBe('AI mode: mock (AI_FORCE_MOCK=true)')
    expect(describeAi(forced)).toEqual({ mode: 'mock', model: 'mock', fastModel: 'mock' })
  })
})
