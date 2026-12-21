import { z } from 'zod'
import { EXAM_MAX_QUESTIONS, RESULT_NOTE_MAX } from '../constants'
import { IdSchema, TimestampSchema } from './common'
import { ChoiceLetterSchema, FitSchema, GradingSourceSchema, ResultStatusSchema } from './enums'

/** Kết quả chấm một câu (F07). */
export const QuestionResultSchema = z.object({
  questionId: IdSchema,
  status: ResultStatusSchema,
  /** Ghi chú nguyên nhân; vắng mặt khi gia sư chọn "Không ghi chú". */
  note: z.string().trim().min(1).max(RESULT_NOTE_MAX).optional(),
  /** Phương án học sinh đã khoanh (câu trắc nghiệm). */
  chosenOption: ChoiceLetterSchema.optional(),
  /** Lỗi thường gặp gia sư chọn từ chip gợi ý (mã lỗi chuẩn hoặc lỗi riêng). */
  errorId: IdSchema.optional(),
})
export type QuestionResult = z.infer<typeof QuestionResultSchema>

const gradingInputShape = {
  /** Đánh giá độ vừa sức (bắt buộc, R2). */
  fit: FitSchema,
  /** Thời gian chấm, tính bằng giây. */
  durationSec: z.number().int().nonnegative(),
  source: GradingSourceSchema,
  results: z.array(QuestionResultSchema).min(1).max(EXAM_MAX_QUESTIONS),
}

function checkUniqueResults(value: { results: QuestionResult[] }, ctx: z.RefinementCtx): void {
  const seen = new Set<string>()
  for (const [index, result] of value.results.entries()) {
    if (seen.has(result.questionId)) {
      ctx.addIssue({
        code: 'custom',
        path: ['results', index, 'questionId'],
        message: 'Mỗi câu chỉ được chấm một lần.',
      })
    }
    seen.add(result.questionId)
  }
}

/** Dữ liệu gia sư gửi khi lưu kết quả chấm một đề. */
export const GradingInputSchema = z.object(gradingInputShape).superRefine(checkUniqueResults)
export type GradingInput = z.infer<typeof GradingInputSchema>

/** Kết quả chấm của một đề (mỗi đề tối đa một lần chấm). */
export const GradingSchema = z
  .object({
    examId: IdSchema,
    ...gradingInputShape,
    gradedAt: TimestampSchema,
  })
  .superRefine(checkUniqueResults)
export type Grading = z.infer<typeof GradingSchema>
