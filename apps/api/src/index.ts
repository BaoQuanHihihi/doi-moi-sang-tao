import { serve } from '@hono/node-server'
import { createApp } from './app'
import { formatAiModeLog, getEnv, warnIfTemporarySecret } from './env'
import { createRuntime } from './runtime'

const env = getEnv()
const runtime = createRuntime(env)
const app = createApp(runtime)

warnIfTemporarySecret(env)
console.log(formatAiModeLog(env))

const server = serve({ fetch: app.fetch, port: env.port }, (info) => {
  console.log(`API đang chạy tại http://localhost:${info.port}`)
})

function shutdown(): void {
  server.close()
  runtime.close()
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
