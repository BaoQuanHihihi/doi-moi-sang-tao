import { zValidator } from '@hono/zod-validator'
import type { ValidationTargets } from 'hono'
import type { z } from 'zod'
import { errorBody, toFieldIssues, VALIDATION_MESSAGE } from './errors'

/** `zValidator` với lỗi 400 theo định dạng chung `{ error: { code, message, fields } }`. */
export function validate<T extends z.ZodType, Target extends keyof ValidationTargets>(
  target: Target,
  schema: T,
) {
  return zValidator(target, schema, (result, c) => {
    if (!result.success) {
      return c.json(
        errorBody('validation_error', VALIDATION_MESSAGE, toFieldIssues(result.error)),
        400,
      )
    }
  })
}
