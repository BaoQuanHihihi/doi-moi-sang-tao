/**
 * Phản hồi của API mà web kiểm tra lại trước khi hiển thị (docs/02 §6).
 * Chỉ khai báo trường giao diện cần; trường lạ bị bỏ qua để server thêm trường mà không vỡ web.
 */
import { z } from 'zod'
import { DEFAULT_ADDRESS_TERM } from '../constants'
import { AnalysisSchema } from './analysis'
import { PublicReportSchema } from './api'
import {
  GradeSchema,
  IdSchema,
  RatioSchema,
  SkillIdSchema,
  TimestampSchema,
  TopicIdSchema,
} from './common'
import { CommonErrorSchema, CustomErrorSchema } from './curriculum'
import {
  AddressTermSchema,
  AiErrorCodeSchema,
  AiModeSchema,
  ExamKindSchema,
  FitSchema,
  GeneratedExamKindSchema,
  LevelSchema,
  QuestionTypeSchema,
  ResultStatusSchema,
  SkillStatusSchema,
  VerifyStatusSchema,
} from './enums'
import { ExamSchema } from './exam'
import { GradingSchema, QuestionResultSchema } from './grading'
import { MixSchema } from './mix'
import { ReportSchema } from './report'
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
  /** `null` = tài khoản không bị giới hạn. */
  limit: z.number().int().nonnegative().nullable(),
  used: z.number().int().nonnegative(),
  remaining: z.number().int().nonnegative().nullable(),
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
              /** Lỗi thường gặp đã gắn khi chấm; tra nhãn ở GET /errors. */
              errorId: IdSchema.optional(),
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

/** GET /students/:id/reports: mới nhất trước. */
export const ReportListSchema = z.object({ reports: z.array(ReportSchema) })

/** POST /students/:id/reports và PATCH /reports/:id */
export const ReportDetailSchema = z.object({ report: ReportSchema })

/** GET /public/reports/:token */
export const PublicReportDetailSchema = z.object({ report: PublicReportSchema })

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

/** PUT /exams/:id/questions: đề sau khi lưu. */
export const QuestionsSavedSchema = ExamDetailSchema.extend({
  /** Đề đã chấm mà nội dung câu vừa đổi: gia sư nên mở lại màn hình chấm để xác nhận. */
  regradeNeeded: z.boolean(),
})

/** POST /exams/:id/verify (F06) */
export const VerifyResultSchema = z.object({
  /** Đề chưa đổi từ lần kiểm tra trước nên máy chủ không gọi AI. */
  skipped: z.boolean(),
  items: z.array(
    z.object({
      questionId: IdSchema,
      status: VerifyStatusSchema,
      /** Đáp án AI tìm được, chỉ có khi lệch. */
      aiAnswer: z.string().nullable(),
      /** Vài bước giải của AI; không lưu nên chỉ có ngay sau khi kiểm tra. */
      work: z.string().nullable(),
    }),
  ),
})
export type VerifyResult = z.infer<typeof VerifyResultSchema>

/** POST /exams/:id/figure/:questionId (P2) */
export const FigureResultSchema = z.object({ figureSvg: z.string() })

/** PUT /exams/:id/grading (F07) */
export const GradingOutcomeSchema = z.object({
  results: z.array(QuestionResultSchema),
  analysis: AnalysisSchema.nullable(),
  /** Đã lưu kết quả chấm nhưng AI phân tích lỗi: mời bấm "Phân tích lại". */
  analysisError: z.object({ code: AiErrorCodeSchema, message: z.string() }).nullable(),
})
export type GradingOutcome = z.infer<typeof GradingOutcomeSchema>

/** POST /exams/:id/analyze (F08) */
export const AnalyzeResultSchema = z.object({ analysis: AnalysisSchema })

/** GET /errors (F12): lỗi chuẩn của chương trình và lỗi riêng của gia sư. */
export const ErrorListSchema = z.object({
  common: z.array(CommonErrorSchema),
  custom: z.array(CustomErrorSchema),
})
export type ErrorList = z.infer<typeof ErrorListSchema>

/** POST /errors: lỗi riêng vừa thêm. */
export const CustomErrorDetailSchema = z.object({ customError: CustomErrorSchema })

/** Một câu trong ngân hàng (F11), kèm thẻ tự động. */
export const BankItemSchema = z.object({
  id: IdSchema,
  /** `exam` = câu từ đề của gia sư; `sample` = câu mẫu (chỉ tài khoản demo thấy). */
  source: z.enum(['exam', 'sample']),
  type: QuestionTypeSchema,
  level: LevelSchema,
  skillId: SkillIdSchema,
  skillTitle: z.string(),
  topicId: TopicIdSchema,
  topicTitle: z.string(),
  grade: GradeSchema,
  text: z.string(),
  choices: z.array(z.string()).nullable(),
  answer: z.string(),
  solution: z.string(),
  hasFigure: z.boolean(),
  figureSvg: z.string().nullable(),
})
export type BankItem = z.infer<typeof BankItemSchema>

/** GET /bank: một trang câu; `total` đếm mọi câu khớp bộ lọc. */
export const BankPageSchema = z.object({
  items: z.array(BankItemSchema),
  total: z.number().int().nonnegative(),
})
export type BankPage = z.infer<typeof BankPageSchema>

/** POST /exams/compose */
export const ExamCreatedSchema = z.object({ examId: IdSchema })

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
