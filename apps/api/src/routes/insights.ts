/** Số liệu và báo cáo của từng học sinh, cùng gắn dưới /api/students/:id. */
import { DEFAULT_ADDRESS_TERM, GeneratedExamKindSchema, ReportCreateSchema } from '@dvs/shared'
import { Hono } from 'hono'
import { z } from 'zod'
import { IdParamSchema } from '../lib/params'
import { validate } from '../lib/validate'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import { createReport, listReports } from '../services/reports'
import { getProgress, getSkillMap, getSuggestion } from '../services/students'
import type { RouteDeps } from './deps'

const SuggestionQuerySchema = z.object({ kind: GeneratedExamKindSchema.optional() })

export function studentInsightRoutes(deps: RouteDeps) {
  const { db } = deps
  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(deps.auth))
    .get(
      '/:id/suggestion',
      validate('param', IdParamSchema),
      validate('query', SuggestionQuerySchema),
      async (c) => {
        const { id } = c.req.valid('param')
        const { kind } = c.req.valid('query')
        return c.json(await getSuggestion(db, c.get('user').id, id, kind), 200)
      },
    )
    .get('/:id/skill-map', validate('param', IdParamSchema), async (c) =>
      c.json(await getSkillMap(db, c.get('user').id, c.req.valid('param').id), 200),
    )
    .get('/:id/progress', validate('param', IdParamSchema), async (c) =>
      c.json(await getProgress(db, c.get('user').id, c.req.valid('param').id), 200),
    )
    .get('/:id/reports', validate('param', IdParamSchema), async (c) => {
      const reports = await listReports(db, c.get('user').id, c.req.valid('param').id)
      return c.json({ reports }, 200)
    })
    .post(
      '/:id/reports',
      validate('param', IdParamSchema),
      validate('json', ReportCreateSchema),
      async (c) => {
        const { id } = c.req.valid('param')
        const { id: tutorId, addressTerm } = c.get('user')
        const input = {
          addressTerm: addressTerm ?? DEFAULT_ADDRESS_TERM,
          ...c.req.valid('json'),
        }
        const report = await createReport(deps, tutorId, id, input)
        return c.json({ report }, 201)
      },
    )
}
