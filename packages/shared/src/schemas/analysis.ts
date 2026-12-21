import { z } from 'zod'
import { ANALYSIS_PATTERNS_MAX } from '../constants'
import { IdSchema, TimestampSchema } from './common'
import { AiModeSchema } from './enums'

/** Đầu ra phân tích lỗi của AI (F08). */
export const AnalysisOutputSchema = z.object({
  /** Nhận xét chung, 2–4 câu. */
  overview: z.string().trim().min(1).max(1200),
  /** Tối đa 4 lỗi lặp lại. */
  patterns: z.array(z.string().trim().min(1).max(300)).max(ANALYSIS_PATTERNS_MAX),
  /** Gợi ý cho đề kế tiếp, 2–3 câu. */
  nextSuggestion: z.string().trim().min(1).max(800),
  /** Nhận xét 1 câu cho từng câu sai hoặc có ghi chú, theo mã câu hỏi. */
  items: z.record(IdSchema, z.string().trim().min(1).max(400)),
})
export type AnalysisOutput = z.infer<typeof AnalysisOutputSchema>

/** Bản phân tích đã lưu của một đề. */
export const AnalysisSchema = AnalysisOutputSchema.extend({
  id: IdSchema,
  examId: IdSchema,
  provider: AiModeSchema,
  createdAt: TimestampSchema,
})
export type Analysis = z.infer<typeof AnalysisSchema>
