import { z } from 'zod'
import {
  ATTACHMENTS_MAX,
  EXAM_MAX_QUESTIONS,
  EXAM_MIN_QUESTIONS,
  RATIONALE_MAX_ITEMS,
} from '../constants'
import { GradeSchema, IdSchema, SkillIdSchema, TimestampSchema, TopicIdSchema } from './common'
import { AiModeSchema, ExamKindSchema } from './enums'
import { MixSchema } from './mix'
import { QuestionSchema } from './question'

/** Một đề kèm các câu hỏi (F03, F05, F11). */
export const ExamSchema = z.object({
  id: IdSchema,
  studentId: IdSchema,
  kind: ExamKindSchema,
  title: z.string().trim().min(1).max(200),
  /** Lớp của nội dung (có thể khác lớp hiện tại của học sinh). */
  gradeOfContent: GradeSchema,
  topicIds: z.array(TopicIdSchema),
  /** "Nội dung khác" gia sư tự nhập ngoài mục lục. */
  customTopic: z.string().trim().min(1).max(300).optional(),
  skillIds: z.array(SkillIdSchema),
  mix: MixSchema,
  /** "Gia sư muốn tập trung". */
  focusText: z.string().trim().max(500).optional(),
  /** "Yêu cầu hoặc mẫu đề". */
  requestText: z.string().trim().max(2000).optional(),
  /** Tên các file đính kèm khi soạn (F13). */
  attachments: z.array(z.string().trim().min(1).max(255)).max(ATTACHMENTS_MAX),
  /** AI hiểu ghi chú thế nào, đã điều chỉnh ra sao (tối đa 3 ý). */
  rationale: z.array(z.string().trim().min(1)).max(RATIONALE_MAX_ITEMS),
  /** Lý do của cơ cấu độ khó gợi ý (F04). */
  suggestionReasons: z.array(z.string().trim().min(1)),
  /** Nhà cung cấp AI đã soạn; `null` với đề tự ghép. */
  provider: AiModeSchema.nullable(),
  model: z.string().trim().min(1).nullable(),
  /** Đã bật "Soạn kỹ" (mô hình mạnh hơn). */
  deep: z.boolean(),
  createdAt: TimestampSchema,
  questions: z.array(QuestionSchema).min(EXAM_MIN_QUESTIONS).max(EXAM_MAX_QUESTIONS),
})
export type Exam = z.infer<typeof ExamSchema>
