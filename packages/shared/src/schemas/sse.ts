/**
 * Sự kiện của luồng SSE `POST /api/exams/generate`.
 * Mỗi sự kiện gửi `event: <type>` và `data: <JSON>`; JSON luôn chứa `type` để client
 * chỉ cần parse `data` bằng `GenerateEventSchema`.
 */
import { z } from 'zod'
import { IdSchema } from './common'
import { AiErrorCodeSchema } from './enums'
import { GeneratedQuestionSchema } from './question'

/** Tiến độ soạn: đã xong `done`/`total` câu. */
export const ProgressEventSchema = z.object({
  type: z.literal('progress'),
  done: z.number().int().nonnegative(),
  total: z.number().int().positive(),
})
export type ProgressEvent = z.infer<typeof ProgressEventSchema>

/** Một câu vừa soạn xong (thứ tự `index` từ 0). */
export const QuestionEventSchema = z.object({
  type: z.literal('question'),
  index: z.number().int().nonnegative(),
  question: GeneratedQuestionSchema,
})
export type QuestionEvent = z.infer<typeof QuestionEventSchema>

/** Đề đã lưu xong. */
export const DoneEventSchema = z.object({
  type: z.literal('done'),
  examId: IdSchema,
  /** Số câu AI viết thừa đã bị cắt / số câu còn thiếu so với cơ cấu (F03: báo cho gia sư). */
  trimmed: z.number().int().nonnegative().default(0),
  missing: z.number().int().nonnegative().default(0),
})
export type DoneEvent = z.infer<typeof DoneEventSchema>

/** Lỗi; `message` là thông báo tiếng Việt thân thiện (AI_ERROR_MESSAGES). */
export const ErrorEventSchema = z.object({
  type: z.literal('error'),
  code: AiErrorCodeSchema,
  message: z.string().trim().min(1),
})
export type ErrorEvent = z.infer<typeof ErrorEventSchema>

export const GenerateEventSchema = z.discriminatedUnion('type', [
  ProgressEventSchema,
  QuestionEventSchema,
  DoneEventSchema,
  ErrorEventSchema,
])
export type GenerateEvent = z.infer<typeof GenerateEventSchema>
export type GenerateEventType = GenerateEvent['type']
