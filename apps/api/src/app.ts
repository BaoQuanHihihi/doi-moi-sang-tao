import { IMAGE_MAX_BYTES, PHOTO_IMAGES_MAX } from '@dvs/shared'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import { csrf } from 'hono/csrf'
import { localizeAuthResponse } from './lib/authErrors'
import { withClientIp } from './lib/clientIp'
import { handleError, handleNotFound } from './lib/errors'
import { demoRoutes } from './routes/demo'
import type { RouteDeps } from './routes/deps'
import { examRoutes } from './routes/exams'
import { generateRoutes } from './routes/generate'
import { studentInsightRoutes } from './routes/insights'
import { bankRoutes, errorRoutes, uploadRoutes } from './routes/library'
import { dashboardRoutes, usageRoutes } from './routes/overview'
import { curriculumRoutes, healthRoutes } from './routes/public'
import { publicReportRoutes, reportRoutes } from './routes/reports'
import { studentRoutes } from './routes/students'
import type { AppDeps } from './runtime'
import { createAiCalls } from './services/aiCalls'

/** Yêu cầu lớn nhất hợp lệ là 4 ảnh chấm bài, cộng phần đầu của multipart. */
const MULTIPART_OVERHEAD_BYTES = 1024 * 1024
const BODY_MAX_BYTES = PHOTO_IMAGES_MAX * IMAGE_MAX_BYTES + MULTIPART_OVERHEAD_BYTES

/** Tạo ứng dụng Hono; mọi route nằm dưới tiền tố /api. Phụ thuộc được truyền vào để test thay thế được. */
export function createApp({ env, db, auth, ai, uploadsDir }: AppDeps) {
  const allowedOrigins = [...new Set([env.webOrigin, env.betterAuthUrl])]
  const aiCalls = createAiCalls(db, ai, env.aiRateLimitPerHour, env.aiUnlimitedEmails)
  const deps: RouteDeps = { env, db, auth, ai, uploadsDir, aiCalls }

  return new Hono()
    .basePath('/api')
    .use(cors({ origin: env.webOrigin, credentials: true }))
    .use(csrf({ origin: allowedOrigins }))
    .use(bodyLimit({ maxSize: BODY_MAX_BYTES }))
    .route('/health', healthRoutes(env))
    .route('/curriculum', curriculumRoutes())
    .route('/public', publicReportRoutes(deps))
    .route('/students', studentRoutes(db, auth))
    .route('/students', studentInsightRoutes(deps))
    .route('/exams', generateRoutes(deps))
    .route('/exams', examRoutes(deps))
    .route('/reports', reportRoutes(deps))
    .route('/bank', bankRoutes(deps))
    .route('/errors', errorRoutes(deps))
    .route('/uploads', uploadRoutes(deps))
    .route('/dashboard', dashboardRoutes(deps))
    .route('/usage', usageRoutes(deps))
    .on(['GET', 'POST'], '/auth/*', async (c) =>
      localizeAuthResponse(await auth.handler(withClientIp(c.req.raw, c.env, env.trustProxy))),
    )
    .route('/demo', demoRoutes({ env, db, auth }))
    .onError(handleError)
    .notFound(handleNotFound)
}

/** Kiểu của ứng dụng, để web dùng `hc<AppType>`. */
export type AppType = ReturnType<typeof createApp>
