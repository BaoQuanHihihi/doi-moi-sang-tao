/** Kiểm tra đầu vào của lớp AI bằng schema của packages/shared (áp luôn giá trị mặc định). */
import type { z } from 'zod'
import { AiError } from './types'

const ISSUES_MAX = 5

export function parseInput<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const parsed = schema.safeParse(value)
  if (parsed.success) return parsed.data
  const detail = parsed.error.issues
    .slice(0, ISSUES_MAX)
    .map((issue) => `${issue.path.join('.') || '(gốc)'}: ${issue.message}`)
    .join('; ')
  throw new AiError('unknown', { message: 'Dữ liệu gửi cho AI không hợp lệ.', detail })
}
