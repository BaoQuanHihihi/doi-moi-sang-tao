/** Sửa/chia sẻ báo cáo của gia sư và trang báo cáo công khai cho phụ huynh (F10, R6). */
import { ReportPatchSchema } from '@dvs/shared'
import { Hono } from 'hono'
import { z } from 'zod'
import { IdParamSchema } from '../lib/params'
import { validate } from '../lib/validate'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import { loadPublicReport, updateReport } from '../services/reports'
import type { RouteDeps } from './deps'

const TokenParamSchema = z.object({ token: z.string().min(1).max(100) })

export function reportRoutes({ db, auth }: RouteDeps) {
  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(auth))
    .patch(
      '/:id',
      validate('param', IdParamSchema),
      validate('json', ReportPatchSchema),
      async (c) => {
        const { id } = c.req.valid('param')
        const report = await updateReport(db, c.get('user').id, id, c.req.valid('json'))
        return c.json({ report }, 200)
      },
    )
}

export function publicReportRoutes({ db }: RouteDeps) {
  return new Hono().get('/reports/:token', validate('param', TokenParamSchema), async (c) => {
    // Thu hồi phải có hiệu lực ngay và trang không được lọt vào kết quả tìm kiếm.
    c.header('Cache-Control', 'no-store')
    c.header('X-Robots-Tag', 'noindex, nofollow')
    return c.json({ report: await loadPublicReport(db, c.req.valid('param').token) }, 200)
  })
}
