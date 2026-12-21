import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { csrf } from 'hono/csrf'
import { localizeAuthResponse } from './lib/authErrors'
import { handleError, handleNotFound } from './lib/errors'
import { curriculumRoutes, healthRoutes } from './routes/public'
import { studentRoutes } from './routes/students'
import type { Runtime } from './runtime'
import { signInDemo } from './services/demo'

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
    .post('/demo/login', async (c) => {
      const response = await signInDemo(auth, env.betterAuthSecret, c.req.raw.headers)
      for (const cookie of response.headers.getSetCookie()) {
        c.header('Set-Cookie', cookie, { append: true })
      }
      const { user } = (await response.json()) as {
        user: { id: string; name: string; email: string }
      }
      return c.json({ user: { id: user.id, name: user.name, email: user.email } }, 200)
    })
    .onError(handleError)
    .notFound(handleNotFound)
}

/** Kiểu của ứng dụng, để web dùng `hc<AppType>`. */
export type AppType = ReturnType<typeof createApp>
