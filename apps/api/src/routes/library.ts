/** Ngân hàng câu hỏi (F11), kho lỗi (F12) và file đính kèm (F13). */
import { getSkill } from '@dvs/curriculum'
import { BankQuerySchema, CustomErrorInputSchema, SkillIdSchema, TopicIdSchema } from '@dvs/shared'
import { Hono } from 'hono'
import { z } from 'zod'
import { badRequest } from '../lib/errors'
import { IdParamSchema } from '../lib/params'
import { validate } from '../lib/validate'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import { searchBank } from '../services/bank'
import { isDemoUser } from '../services/demo'
import { addCustomError, deleteCustomError, listErrors } from '../services/errorLibrary'
import { saveUpload } from '../services/uploads'
import type { RouteDeps } from './deps'

const ErrorQuerySchema = z.object({
  skillId: SkillIdSchema.optional(),
  topicId: TopicIdSchema.optional(),
})

const UploadFormSchema = z.object({
  file: z.instanceof(File, { message: 'Cần gửi một file trong trường "file".' }),
})

export function bankRoutes({ db, auth }: RouteDeps) {
  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(auth))
    .get('/', validate('query', BankQuerySchema), async (c) => {
      const user = c.get('user')
      const scope = { tutorId: user.id, includeSamples: isDemoUser(user) }
      return c.json(await searchBank(db, scope, c.req.valid('query')), 200)
    })
}

export function errorRoutes({ db, auth }: RouteDeps) {
  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(auth))
    .get('/', validate('query', ErrorQuerySchema), async (c) =>
      c.json(await listErrors(db, c.get('user').id, c.req.valid('query')), 200),
    )
    .post('/', validate('json', CustomErrorInputSchema), async (c) => {
      const input = c.req.valid('json')
      if (!getSkill(input.skillId)) {
        const message = 'Kỹ năng không có trong chương trình.'
        throw badRequest(message, [{ path: 'skillId', message }])
      }
      return c.json({ customError: await addCustomError(db, c.get('user').id, input) }, 201)
    })
    .delete('/:id', validate('param', IdParamSchema), async (c) => {
      await deleteCustomError(db, c.get('user').id, c.req.valid('param').id)
      return c.json({ ok: true as const }, 200)
    })
}

export function uploadRoutes({ uploadsDir, auth }: RouteDeps) {
  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(auth))
    .post('/', validate('form', UploadFormSchema), async (c) =>
      c.json(await saveUpload(uploadsDir, c.get('user').id, c.req.valid('form').file), 201),
    )
}
