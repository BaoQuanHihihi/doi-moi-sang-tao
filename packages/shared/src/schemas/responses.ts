/**
 * Phản hồi của API mà web kiểm tra lại trước khi hiển thị (docs/02 §6).
 * Chỉ khai báo trường giao diện cần; trường lạ bị bỏ qua để server thêm trường mà không vỡ web.
 */
import { z } from 'zod'
import { DEFAULT_ADDRESS_TERM } from '../constants'
import { GradeSchema, IdSchema, RatioSchema, TimestampSchema } from './common'
import { AddressTermSchema, AiModeSchema, ExamKindSchema, FitSchema } from './enums'
import { StudentSummarySchema } from './student'

/** Mọi lỗi API trả `{ error: { code, message, fields? } }`. */
export const ApiErrorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
  }),
})
export type ApiErrorBody = z.infer<typeof ApiErrorBodySchema>

/** GET /health */
export const HealthSchema = z.object({
  ok: z.literal(true),
  ai: z.object({ mode: AiModeSchema, model: z.string(), fastModel: z.string() }),
})
export type Health = z.infer<typeof HealthSchema>

/** Gia sư đang đăng nhập (phần `user` của phiên Better Auth). */
export const TutorSchema = z.object({
  id: IdSchema,
  name: z.string(),
  email: z.string(),
  /** Xưng hô mặc định trong báo cáo gửi phụ huynh (F16). */
  addressTerm: AddressTermSchema.catch(DEFAULT_ADDRESS_TERM),
})
export type Tutor = z.infer<typeof TutorSchema>

/** Một dòng trong danh sách đề (GET /exams, và `ungradedExams` của GET /dashboard). */
export const ExamListItemSchema = z.object({
  id: IdSchema,
  studentId: IdSchema,
  studentName: z.string(),
  kind: ExamKindSchema,
  title: z.string(),
  gradeOfContent: GradeSchema,
  topicIds: z.array(z.string()),
  createdAt: TimestampSchema,
  questionCount: z.number().int().nonnegative(),
  /** Số câu lệch đáp án ở lần kiểm tra chéo gần nhất. */
  mismatchCount: z.number().int().nonnegative(),
  /** `null` = chưa chấm. */
  graded: z
    .object({
      correct: z.number().int().nonnegative(),
      wrong: z.number().int().nonnegative(),
      skipped: z.number().int().nonnegative(),
      accuracy: RatioSchema,
      fit: FitSchema,
      gradedAt: TimestampSchema,
    })
    .nullable(),
})
export type ExamListItem = z.infer<typeof ExamListItemSchema>

/** GET /exams */
export const ExamListSchema = z.object({ exams: z.array(ExamListItemSchema) })

/** Vì sao một em nằm trong danh sách "Cần chú ý" (F15). */
export const AttentionReasonSchema = z.enum(['too_hard', 'low_accuracy', 'inactive'])
export type AttentionReason = z.infer<typeof AttentionReasonSchema>

/** GET /dashboard */
export const DashboardSchema = z.object({
  stats: z.object({
    studentCount: z.number().int().nonnegative(),
    examsThisWeek: z.number().int().nonnegative(),
    /** `null` nếu chưa chấm đề nào. */
    averageGradingSec: z.number().int().nonnegative().nullable(),
    skillsFilled30Days: z.number().int().nonnegative(),
  }),
  attention: z.array(
    z.object({
      student: z.object({
        id: IdSchema,
        name: z.string(),
        grade: GradeSchema,
        avatarColor: z.string(),
      }),
      reasons: z.array(AttentionReasonSchema).min(1),
      lastExamAt: TimestampSchema.nullable(),
    }),
  ),
  ungradedExams: z.array(ExamListItemSchema),
})
export type Dashboard = z.infer<typeof DashboardSchema>

/** GET /usage: lượt AI trong giờ qua (R7). */
export const UsageSchema = z.object({
  limit: z.number().int().nonnegative(),
  used: z.number().int().nonnegative(),
  remaining: z.number().int().nonnegative(),
  /** Lúc lượt cũ nhất hết tính; `null` nếu chưa dùng lượt nào. */
  resetAt: TimestampSchema.nullable(),
})
export type Usage = z.infer<typeof UsageSchema>

/** GET /students */
export const StudentListSchema = z.object({ students: z.array(StudentSummarySchema) })

/** POST /demo/reset */
export const DemoResetSchema = z.object({
  ok: z.literal(true),
  students: z.number().int().nonnegative(),
  exams: z.number().int().nonnegative(),
  reports: z.number().int().nonnegative(),
})
export type DemoReset = z.infer<typeof DemoResetSchema>
