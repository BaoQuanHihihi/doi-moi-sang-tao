import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { publicReportPreview } from '@dvs/core'
import { serve } from '@hono/node-server'
import { createApp } from './app'
import { formatAiModeLog, getEnv, REPO_ROOT, warnIfTemporarySecret } from './env'
import { AppError } from './lib/errors'
import { createRuntime } from './runtime'
import { loadPublicReport } from './services/reports'
import { createWebApp, joinApiAndWeb } from './web'

const WEB_DIST = resolve(REPO_ROOT, 'apps/web/dist')

const env = getEnv()
const runtime = createRuntime(env)
const api = createApp(runtime)

/** Ở dev thì Vite phục vụ web; chỉ production mới phục vụ bản đã build. */
function buildFetch() {
  if (env.nodeEnv !== 'production') return api.fetch
  if (!existsSync(join(WEB_DIST, 'index.html'))) {
    console.warn('[cảnh báo] Chưa có bản build web nên chỉ chạy API. Chạy `pnpm build` trước.')
    return api.fetch
  }
  const web = createWebApp({
    distDir: WEB_DIST,
    previewOf: async (token) => {
      try {
        return publicReportPreview(await loadPublicReport(runtime.db, token))
      } catch (error) {
        if (error instanceof AppError && error.status === 404) return null
        throw error
      }
    },
  })
  return joinApiAndWeb(api.fetch, web.fetch)
}

warnIfTemporarySecret(env)
console.log(formatAiModeLog(env))

const server = serve({ fetch: buildFetch(), port: env.port }, (info) => {
  console.log(
    env.nodeEnv === 'production'
      ? `Đề Vừa Sức đang chạy tại http://localhost:${info.port}`
      : `API đang chạy tại http://localhost:${info.port}`,
  )
})

function shutdown(): void {
  server.close()
  runtime.close()
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
