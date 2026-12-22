/**
 * Phản hồi của API mà web kiểm tra lại trước khi hiển thị (docs/02 §6).
 * Chỉ khai báo trường giao diện cần; trường lạ bị bỏ qua để server thêm trường mà không vỡ web.
 */
import { z } from 'zod'
import { DEFAULT_ADDRESS_TERM } from '../constants'
import { AnalysisSchema } from './analysis'
import { GradeSchema, IdSchema, RatioSchema, TimestampSchema } from './common'
import {
  AddressTermSchema,
  AiModeSchema,
  ExamKindSchema,
  FitSchema,
  GeneratedExamKindSchema,
  ResultStatusSchema,
  SkillStatusSchema,
} from './enums'
import { ExamSchema } from './exam'
import { GradingSchema } from './grading'
import { MixSchema } from './mix'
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

/** GET/PATCH /students/:id, POST /students */
export const StudentDetailSchema = z.object({ student: StudentSummarySchema })

/** Các lời gọi xóa. */
export const OkSchema = z.object({ ok: z.literal(true) })

/** GET /students/:id/suggestion: cơ cấu độ khó gợi ý và lý do (F04). */
export const SuggestionSchema = z.object({
  kind: GeneratedExamKindSchema,
  /** Chưa có đề nào được chấm → nên làm đề đầu vào trước. */
  recommendedKind: GeneratedExamKindSchema,
  mix: MixSchema,
  reasons: z.array(z.string()),
  estimatedMinutes: z.number().nonnegative(),
})
export type Suggestion = z.infer<typeof SuggestionSchema>

/** GET /students/:id/skill-map (F09) */
export const SkillMapSchema = z.object({
  summary: z.object({
    tested: z.number().int().nonnegative(),
    counts: z.record(SkillStatusSchema, z.number().int().nonnegative()),
  }),
  topics: z.array(
    z.object({
      topicId: z.string(),
      title: z.string(),
      grade: GradeSchema,
      skills: z.array(
        z.object({
          skillId: z.string(),
          title: z.string(),
          status: SkillStatusSchema,
          /** Cũ → mới. */
          history: z.array(
            z.object({
              examId: IdSchema,
              examTitle: z.string(),
              gradedAt: TimestampSchema,
              questionId: IdSchema.optional(),
              status: ResultStatusSchema,
              note: z.string().optional(),
            }),
          ),
        }),
      ),
    }),
  ),
})
export type SkillMap = z.infer<typeof SkillMapSchema>

/** GET /students/:id/progress: mỗi đề đã chấm một điểm, cũ → mới. */
export const ProgressSeriesSchema = z.object({
  points: z.array(
    z.object({
      examId: IdSchema,
      title: z.string(),
      gradedAt: TimestampSchema,
      fit: FitSchema,
      correct: z.number().int().nonnegative(),
      total: z.number().int().nonnegative(),
      accuracy: RatioSchema,
      /** Số kỹ năng Đã lấp / Vững tính tới hết đề này. */
      filled: z.number().int().nonnegative(),
      solid: z.number().int().nonnegative(),
    }),
  ),
})
export type ProgressPoint = z.infer<typeof ProgressSeriesSchema>['points'][number]

/** GET /exams/:id */
export const ExamDetailSchema = z.object({
  student: z.object({ id: IdSchema, name: z.string(), grade: GradeSchema }),
  exam: ExamSchema,
  grading: GradingSchema.nullable(),
  analysis: AnalysisSchema.nullable(),
  /** `current: false` = đề đã sửa sau lần kiểm tra chéo (R3). */
  verification: z.object({ createdAt: TimestampSchema, current: z.boolean() }).nullable(),
})
export type ExamDetail = z.infer<typeof ExamDetailSchema>

/** POST /uploads (F13) */
export const UploadedFileSchema = z.object({
  fileId: z.uuid(),
  name: z.string(),
  kind: z.enum(['image', 'pdf', 'docx']),
  pages: z.number().int().optional(),
  chars: z.number().int().optional(),
})
export type UploadedFile = z.infer<typeof UploadedFileSchema>

/** POST /demo/reset */
export const DemoResetSchema = z.object({
  ok: z.literal(true),
  students: z.number().int().nonnegative(),
  exams: z.number().int().nonnegative(),
  reports: z.number().int().nonnegative(),
})
export type DemoReset = z.infer<typeof DemoResetSchema>
