/** Tiện ích test: máy chủ thật trên CSDL SQLite tạm, gọi qua `app.request`. */
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApp } from './app'
import { runMigrations } from './db/migrate'
import { type Env, parseEnv } from './env'
import { createRuntime } from './runtime'

const TEST_SECRET = 'test-secret-test-secret-test-secret-123456'
const WEB_ORIGIN = 'http://localhost:5173'

export async function createTestServer(overrides: Record<string, string> = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'dvs-api-'))
  const env: Env = parseEnv({
    NODE_ENV: 'test',
    DATABASE_URL: `file:${join(dir, 'test.db')}`,
    BETTER_AUTH_SECRET: TEST_SECRET,
    WEB_ORIGIN,
    ...overrides,
  })
  const runtime = createRuntime(env)
  await runMigrations(runtime.db)
  const app = createApp(runtime)

  /** Phiên của một người dùng: giữ cookie giữa các lần gọi. */
  function session() {
    const cookies = new Map<string, string>()
    const remember = (response: Response) => {
      for (const line of response.headers.getSetCookie()) {
        const [pair] = line.split(';')
        const [name, ...rest] = (pair ?? '').split('=')
        if (name) cookies.set(name, rest.join('='))
      }
    }
    async function request(
      path: string,
      init: {
        method?: string
        body?: unknown
        rawBody?: string
        headers?: Record<string, string>
      } = {},
    ) {
      const headers: Record<string, string> = { origin: WEB_ORIGIN }
      if (cookies.size > 0) {
        headers.cookie = [...cookies].map(([name, value]) => `${name}=${value}`).join('; ')
      }
      if (init.body !== undefined || init.rawBody !== undefined) {
        headers['content-type'] = 'application/json'
      }
      Object.assign(headers, init.headers)
      const response = await app.request(path, {
        method: init.method ?? 'GET',
        headers,
        body: init.rawBody ?? (init.body === undefined ? undefined : JSON.stringify(init.body)),
      })
      remember(response)
      return response
    }
    return {
      request,
      get: (path: string) => request(path),
      post: (path: string, body?: unknown) => request(path, { method: 'POST', body: body ?? {} }),
      patch: (path: string, body: unknown) => request(path, { method: 'PATCH', body }),
      delete: (path: string) => request(path, { method: 'DELETE' }),
      signUp: (email: string, name = 'Cô Lan') =>
        request('/api/auth/sign-up/email', {
          method: 'POST',
          body: { email, name, password: 'matkhau-123' },
        }),
      signIn: (email: string, password = 'matkhau-123') =>
        request('/api/auth/sign-in/email', { method: 'POST', body: { email, password } }),
      hasCookies: () => cookies.size > 0,
    }
  }

  return {
    app,
    env,
    runtime,
    session,
    close: () => {
      runtime.close()
      rmSync(dir, { recursive: true, force: true })
    },
  }
}

export type TestServer = Awaited<ReturnType<typeof createTestServer>>
