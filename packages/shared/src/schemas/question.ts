import { z } from 'zod'
import { IdSchema, SvgMarkupSchema } from './common'
import { VerifyStatusSchema } from './enums'
import { checkQuestionShape, questionContentShape } from './question-shape'

export { ChoicesSchema, type Distractors, DistractorsSchema } from './question-shape'

/**
 * Câu hỏi do AI (hoặc dữ liệu mẫu) sinh ra, chưa gắn vào đề.
 * Trắc nghiệm: đúng 4 phương án, đáp án A–D. Tự luận: không có phương án.
 */
export const GeneratedQuestionSchema = z
  .object({
    ...questionContentShape,
    /**
     * Mã câu gốc khi câu được lấy từ kho (dữ liệu mẫu, ngân hàng câu hỏi); AI thật không điền.
     * API lưu vào `questions.sourceQuestionId` để lần sau tránh lặp và để mock kiểm tra chéo.
     */
    sourceId: IdSchema.optional(),
  })
  .superRefine(checkQuestionShape)
export type GeneratedQuestion = z.infer<typeof GeneratedQuestionSchema>

/** Câu hỏi đã lưu trong một đề (F03, F05, F06). */
export const QuestionSchema = z
  .object({
    id: IdSchema,
    /** Thứ tự hiển thị trong đề, tăng dần từ 0. */
    position: z.number().int().nonnegative(),
    ...questionContentShape,
    /** Hình minh họa SVG đã làm sạch (P2). */
    figureSvg: SvgMarkupSchema.optional(),
    verifyStatus: VerifyStatusSchema,
    /** Đáp án AI tìm được khi kiểm tra chéo (để gia sư đối chiếu khi `mismatch`). */
    verifyAiAnswer: z.string().trim().min(1).max(1000).optional(),
  })
  .superRefine(checkQuestionShape)
export type Question = z.infer<typeof QuestionSchema>
