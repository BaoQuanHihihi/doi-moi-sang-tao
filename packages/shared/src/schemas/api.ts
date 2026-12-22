/** Dữ liệu yêu cầu của API nghiệp vụ (docs/02 §6): dùng chung cho kiểm tra ở server và biểu mẫu ở web. */
import { z } from 'zod'
import {
  ATTACHMENTS_MAX,
  BANK_QUERY_MAX,
  EXAM_MAX_QUESTIONS,
  EXAM_MIN_QUESTIONS,
  REPORT_MESSAGE_MAX,
  REPORT_PLAN_MAX,
  RESULT_NOTE_MAX,
  STUDENT_NAME_MAX,
} from '../constants'
import {
  GradeSchema,
  IdSchema,
  RatioSchema,
  SkillIdSchema,
  TimestampSchema,
  TopicIdSchema,
} from './common'
import {
  AddressTermSchema,
  ChoiceLetterSchema,
  FitSchema,
  GeneratedExamKindSchema,
  GradingSourceSchema,
  LevelSchema,
  QuestionTypeSchema,
  ResultStatusSchema,
  SkillStatusSchema,
} from './enums'
import { ExamMixSchema } from './mix'
import { checkQuestionShape, questionContentShape } from './question-shape'
import { SkillRefSchema } from './report'

// ---------- Soạn đề (F03) ----------

/** Mã file đã tải lên (POST /api/uploads); UUID nên không thể chứa đường dẫn. */
export const FileIdSchema = z.uuid()

export const GenerateExamRequestSchema = z
  .object({
    studentId: IdSchema,
    kind: GeneratedExamKindSchema,
    gradeOfContent: GradeSchema,
    topicIds: z.array(TopicIdSchema).max(20).default([]),
    customTopic: z.string().trim().min(1).max(300).optional(),
    /** Rỗng = mọi kỹ năng của các chủ đề đã chọn. */
    skillIds: z.array(SkillIdSchema).max(100).default([]),
    mix: ExamMixSchema,
    focusText: z.string().trim().min(1).max(500).optional(),
    requestText: z.string().trim().min(1).max(2000).optional(),
    fileIds: z.array(FileIdSchema).max(ATTACHMENTS_MAX).default([]),
    deep: z.boolean().default(false),
  })
  .refine((input) => input.topicIds.length > 0 || input.customTopic !== undefined, {
    path: ['topicIds'],
    message: 'Chọn ít nhất một chủ đề hoặc nhập nội dung khác.',
  })
export type GenerateExamRequestInput = z.input<typeof GenerateExamRequestSchema>
export type GenerateExamRequestBody = z.output<typeof GenerateExamRequestSchema>

// ---------- Sửa đề (F05) ----------

export const ExamPatchSchema = z.object({ title: z.string().trim().min(1).max(200) })
export type ExamPatch = z.infer<typeof ExamPatchSchema>

/**
 * Một câu khi lưu lại đề. Có `id` của câu đang có trong đề → sửa câu đó; vắng hoặc mã lạ → câu mới.
 * `figureSvg: null` xóa hình; giá trị khác bị bỏ qua (hình chỉ do server sinh và làm sạch).
 */
export const QuestionEditSchema = z
  .object({
    id: IdSchema.optional(),
    ...questionContentShape,
    figureSvg: z.string().nullable().optional(),
  })
  .superRefine(checkQuestionShape)
export type QuestionEdit = z.infer<typeof QuestionEditSchema>

export const QuestionsPutSchema = z.object({
  /** Thứ tự trong mảng là thứ tự trong đề. */
  questions: z.array(QuestionEditSchema).min(EXAM_MIN_QUESTIONS).max(EXAM_MAX_QUESTIONS),
})
export type QuestionsPut = z.infer<typeof QuestionsPutSchema>

export const FigureRequestSchema = z.object({
  /** Mô tả thêm của gia sư về hình cần vẽ. */
  hint: z.string().trim().min(1).max(500).optional(),
})

// ---------- Chấm (F07) ----------

/** Kết quả một câu gia sư gửi lên. Trắc nghiệm có `chosenOption` thì server tự tính đúng/sai. */
export const GradingRequestResultSchema = z.object({
  questionId: IdSchema,
  status: ResultStatusSchema.optional(),
  note: z.string().trim().min(1).max(RESULT_NOTE_MAX).optional(),
  chosenOption: ChoiceLetterSchema.optional(),
  /** Vắng → server tự gợi ý từ phương án nhiễu; `null` → gia sư không muốn gắn lỗi. */
  errorId: IdSchema.nullable().optional(),
})
export type GradingRequestResult = z.infer<typeof GradingRequestResultSchema>

export const GradingRequestSchema = z.object({
  fit: FitSchema,
  durationSec: z.number().int().nonnegative(),
  source: GradingSourceSchema.default('manual'),
  results: z.array(GradingRequestResultSchema).min(1).max(EXAM_MAX_QUESTIONS),
})
export type GradingRequest = z.infer<typeof GradingRequestSchema>

// ---------- Ngân hàng câu hỏi, ghép đề (F11) ----------

export const BANK_PAGE_MAX = 100
export const BANK_PAGE_DEFAULT = 50

/** Tham số truy vấn luôn là chuỗi nên số phải được ép kiểu. */
export const BankQuerySchema = z.object({
  q: z.string().trim().max(BANK_QUERY_MAX).optional(),
  grade: z.coerce.number().pipe(GradeSchema).optional(),
  level: LevelSchema.optional(),
  topicId: TopicIdSchema.optional(),
  skillId: SkillIdSchema.optional(),
  type: QuestionTypeSchema.optional(),
  /** Chỉ lấy câu có (`true`) hoặc không có (`false`) hình. */
  hasFigure: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
  limit: z.coerce.number().int().min(1).max(BANK_PAGE_MAX).default(BANK_PAGE_DEFAULT),
  offset: z.coerce.number().int().min(0).default(0),
})
export type BankQuery = z.output<typeof BankQuerySchema>

export const ComposeExamSchema = z.object({
  studentId: IdSchema,
  title: z.string().trim().min(1).max(200),
  /** Mã câu trong ngân hàng, theo thứ tự trong đề. */
  questionIds: z
    .array(IdSchema)
    .min(EXAM_MIN_QUESTIONS)
    .max(EXAM_MAX_QUESTIONS)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: 'Mỗi câu chỉ được thêm một lần.',
    }),
})
export type ComposeExam = z.infer<typeof ComposeExamSchema>

// ---------- Báo cáo phụ huynh (F10) ----------

export const ReportCreateSchema = z
  .object({
    /** Vắng → 4 tuần gần nhất. */
    periodStart: TimestampSchema.optional(),
    periodEnd: TimestampSchema.optional(),
    /** Vắng → xưng hô mặc định trong Cài đặt của gia sư (F16). */
    addressTerm: AddressTermSchema.optional(),
    length: z.enum(['short', 'full']).default('full'),
  })
  .refine(
    ({ periodStart, periodEnd }) =>
      periodStart === undefined || periodEnd === undefined || periodStart <= periodEnd,
    { path: ['periodStart'], message: 'Ngày bắt đầu phải trước ngày kết thúc.' },
  )
export type ReportCreate = z.output<typeof ReportCreateSchema>

export const ReportPatchSchema = z
  .object({
    message: z.string().trim().min(1).max(REPORT_MESSAGE_MAX).optional(),
    /** Kế hoạch tuần tới hiện trên trang công khai; `null` để ẩn. */
    plan: z.string().trim().min(1).max(REPORT_PLAN_MAX).nullable().optional(),
    share: z.literal(true).optional(),
    revoke: z.literal(true).optional(),
  })
  .refine((patch) => Object.values(patch).some((value) => value !== undefined), {
    message: 'Cần ít nhất một trường để sửa.',
  })
  .refine((patch) => !(patch.share && patch.revoke), {
    message: 'Không thể vừa chia sẻ vừa thu hồi liên kết.',
  })
export type ReportPatch = z.infer<typeof ReportPatchSchema>

/**
 * Dữ liệu trang báo cáo công khai. Danh sách trường được phép lộ ra ngoài (R6): không mã học sinh,
 * không email, không ghi chú hồ sơ, chỉ tên gọi. `strictObject` để thêm nhầm trường là lỗi ngay.
 */
export const PublicReportSchema = z.strictObject({
  displayName: z.string().trim().min(1).max(STUDENT_NAME_MAX),
  grade: GradeSchema,
  periodStart: TimestampSchema,
  periodEnd: TimestampSchema,
  examCount: z.number().int().nonnegative(),
  accuracyStart: RatioSchema.nullable(),
  accuracyEnd: RatioSchema.nullable(),
  filledSkills: z.array(SkillRefSchema),
  practicingSkills: z.array(SkillRefSchema),
  gapSkills: z.array(SkillRefSchema),
  skillCounts: z.record(SkillStatusSchema, z.number().int().nonnegative()),
  plan: z.string().nullable(),
  message: z.string(),
  createdAt: TimestampSchema,
})
export type PublicReport = z.infer<typeof PublicReportSchema>
