import { z } from 'zod'

/** Mức độ câu hỏi: dễ, trung bình, khó. */
export const LevelSchema = z.enum(['easy', 'medium', 'hard'])
export type Level = z.infer<typeof LevelSchema>

/** Loại câu hỏi: trắc nghiệm (`mcq`) hoặc tự luận (`essay`). */
export const QuestionTypeSchema = z.enum(['mcq', 'essay'])
export type QuestionType = z.infer<typeof QuestionTypeSchema>

/** Đánh giá độ vừa sức của gia sư sau khi chấm: quá dễ, vừa sức, quá khó. */
export const FitSchema = z.enum(['easy', 'ok', 'hard'])
export type Fit = z.infer<typeof FitSchema>

/** Kết quả một câu khi chấm: đúng, sai, bỏ trống. */
export const ResultStatusSchema = z.enum(['correct', 'wrong', 'skipped'])
export type ResultStatus = z.infer<typeof ResultStatusSchema>

/** Loại đề: kiểm tra đầu vào, luyện theo ghi chú, tự ghép từ ngân hàng câu hỏi. */
export const ExamKindSchema = z.enum(['diagnostic', 'practice', 'composed'])
export type ExamKind = z.infer<typeof ExamKindSchema>

/** Loại đề do AI soạn (đề tự ghép không qua AI). */
export const GeneratedExamKindSchema = ExamKindSchema.exclude(['composed'])
export type GeneratedExamKind = z.infer<typeof GeneratedExamKindSchema>

/** Chế độ AI đang chạy: Claude, Gemini hoặc dữ liệu mẫu (mock). */
export const AiModeSchema = z.enum(['claude', 'gemini', 'mock'])
export type AiMode = z.infer<typeof AiModeSchema>

/** Trạng thái kỹ năng trên bản đồ lỗ hổng (F09): chưa kiểm tra, đang hổng, đang lấp, đã lấp, vững. */
export const SkillStatusSchema = z.enum(['untested', 'gap', 'filling', 'filled', 'solid'])
export type SkillStatus = z.infer<typeof SkillStatusSchema>

/** Trạng thái kiểm tra chéo đáp án (F06); `stale` = đề đã sửa sau lần kiểm tra. */
export const VerifyStatusSchema = z.enum(['none', 'match', 'mismatch', 'stale'])
export type VerifyStatus = z.infer<typeof VerifyStatusSchema>

/** Chữ cái của phương án trắc nghiệm. */
export const ChoiceLetterSchema = z.enum(['A', 'B', 'C', 'D'])
export type ChoiceLetter = z.infer<typeof ChoiceLetterSchema>

/** Nguồn kết quả chấm: gia sư chấm tay hoặc duyệt đề xuất từ ảnh (F14). */
export const GradingSourceSchema = z.enum(['manual', 'photo'])
export type GradingSource = z.infer<typeof GradingSourceSchema>

/** Cách gia sư xưng hô với phụ huynh trong tin nhắn báo cáo. */
export const AddressTermSchema = z.enum(['cô', 'thầy', 'anh', 'chị'])
export type AddressTerm = z.infer<typeof AddressTermSchema>

/**
 * Mã lỗi khi gọi AI, ứng với thông báo chuẩn ở docs/01 §6:
 * hết hạn mức, key sai, kết quả sai định dạng, mạng, file đính kèm, người dùng dừng, lỗi khác.
 */
export const AiErrorCodeSchema = z.enum([
  'rate_limited',
  'auth',
  'invalid_output',
  'network',
  'attachment',
  'aborted',
  'unknown',
])
export type AiErrorCode = z.infer<typeof AiErrorCodeSchema>
