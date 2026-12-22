import { z } from 'zod'
import { ERROR_DETAIL_MAX, ERROR_LABEL_MAX } from '../constants'
import {
  ErrorIdSchema,
  GradeSchema,
  IdSchema,
  SkillIdSchema,
  TimestampSchema,
  TopicIdSchema,
} from './common'

/** Một kỹ năng cụ thể, kiểm tra được bằng một câu hỏi. */
export const SkillSchema = z.object({
  id: SkillIdSchema,
  topicId: TopicIdSchema,
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(400),
  /** Một câu mẫu tiêu biểu cho dạng bài của kỹ năng. */
  examplePattern: z.string().trim().min(1).max(400),
})
export type Skill = z.infer<typeof SkillSchema>

/** Một chủ đề trong mục lục Toán THCS (GDPT 2018, sách Kết nối tri thức). */
export const TopicSchema = z.object({
  id: TopicIdSchema,
  grade: GradeSchema,
  /** Thứ tự trong lớp, bắt đầu từ 1, theo trình tự sách giáo khoa. */
  order: z.number().int().min(1),
  title: z.string().trim().min(1).max(120),
  skills: z.array(SkillSchema).min(4).max(8),
})
export type Topic = z.infer<typeof TopicSchema>

/** Lỗi thường gặp trong kho lỗi chuẩn, kèm ví dụ sai và cách nhắc (F12). */
export const CommonErrorSchema = z.object({
  id: ErrorIdSchema,
  skillId: SkillIdSchema,
  label: z.string().trim().min(1).max(160),
  /** Ví dụ bài làm sai, có LaTeX. */
  wrongExample: z.string().trim().min(1).max(300),
  /** Cách nhắc ngắn, giọng gia sư. */
  tip: z.string().trim().min(1).max(300),
})
export type CommonError = z.infer<typeof CommonErrorSchema>

/** Chương trình theo lớp: lớp → chủ đề → kỹ năng (GET /api/curriculum). */
export const CurriculumSchema = z.object({
  grades: z.array(
    z.object({
      grade: GradeSchema,
      topics: z.array(TopicSchema),
    }),
  ),
})
export type Curriculum = z.infer<typeof CurriculumSchema>

const customErrorInputShape = {
  skillId: SkillIdSchema,
  label: z.string().trim().min(1).max(ERROR_LABEL_MAX),
  wrongExample: z.string().trim().min(1).max(ERROR_DETAIL_MAX).optional(),
  tip: z.string().trim().min(1).max(ERROR_DETAIL_MAX).optional(),
}

/** Lỗi riêng gia sư tự thêm (chỉ gia sư đó thấy). */
export const CustomErrorSchema = z.object({
  id: IdSchema,
  ...customErrorInputShape,
  createdAt: TimestampSchema,
})
export type CustomError = z.infer<typeof CustomErrorSchema>

/** Dữ liệu gia sư nhập khi thêm lỗi riêng. */
export const CustomErrorInputSchema = z.object(customErrorInputShape)
export type CustomErrorInput = z.infer<typeof CustomErrorInputSchema>
