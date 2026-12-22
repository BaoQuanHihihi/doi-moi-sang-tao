import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { csrf } from 'hono/csrf'
import { localizeAuthResponse } from './lib/authErrors'
import { handleError, handleNotFound } from './lib/errors'
import { demoRoutes } from './routes/demo'
import { curriculumRoutes, healthRoutes } from './routes/public'
import { studentRoutes } from './routes/students'
import type { Runtime } from './runtime'

/** Tạo ứng dụng Hono; mọi route nằm dưới tiền tố /api. Phụ thuộc được truyền vào để test thay thế được. */
export function createApp({ env, db, auth }: Pick<Runtime, 'env' | 'db' | 'auth'>) {
  const allowedOrigins = [...new Set([env.webOrigin, env.betterAuthUrl])]

  return new Hono()
    .basePath('/api')
    .use(cors({ origin: env.webOrigin, credentials: true }))
    .use(csrf({ origin: allowedOrigins }))
    .route('/health', healthRoutes(env))
    .route('/curriculum', curriculumRoutes())
    .route('/students', studentRoutes(db, auth))
    .on(['GET', 'POST'], '/auth/*', async (c) =>
      localizeAuthResponse(await auth.handler(c.req.raw)),
    )
    .route('/demo', demoRoutes({ env, db, auth }))
    .onError(handleError)
    .notFound(handleNotFound)
}

/** Kiểu của ứng dụng, để web dùng `hc<AppType>`. */
export type AppType = ReturnType<typeof createApp>
