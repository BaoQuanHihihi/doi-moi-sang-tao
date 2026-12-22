/**
 * Schema Zod của các file YAML trong `fixtures/` (docs/05). Nội dung câu hỏi dùng lại đúng
 * schema `GeneratedQuestionSchema` mà AI thật phải tuân theo, nên mock trả cùng định dạng.
 */
import {
  AddressTermSchema,
  ExamKindSchema,
  FitSchema,
  GeneratedExamKindSchema,
  GeneratedQuestionSchema,
  GradeSchema,
  IdSchema,
  RatioSchema,
  ResultStatusSchema,
  SvgMarkupSchema,
  TopicIdSchema,
} from '@dvs/shared'
import { z } from 'zod'

/** YAML hay đọc `answer: 32` thành số: cho phép số và đổi thành chuỗi. */
const numberAsText = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (typeof value === 'number' ? String(value) : value), schema)

const TemplateTextSchema = z.string().trim().min(1).max(1500)

// ---------- Câu hỏi (fixtures/exams/gN/<chủ-đề>.yaml) ----------

const { sourceId: _sourceId, target, answer, choices, ...content } = GeneratedQuestionSchema.shape

/** Một câu hỏi mẫu: nội dung như AI sinh + mã câu và các cờ riêng của mock. */
export const MockQuestionFixtureSchema = z
  .strictObject({
    /** Mã ổn định của câu, ví dụ `g6-lt-001`. */
    id: IdSchema,
    ...content,
    target: target.default(null),
    answer: numberAsText(answer),
    choices: z
      .array(numberAsText(z.string().trim().min(1).max(500)))
      .length(4)
      .optional(),
    /** Kiểm tra chéo ở chế độ mock trả đáp án khác cho câu này (demo cảnh báo F06). */
    mockVerifyMismatch: z.boolean().default(false),
    /** Đáp án "AI giải ra" khi `mockVerifyMismatch`; bắt buộc với tự luận. */
    mockVerifyAnswer: numberAsText(z.string().trim().min(1).max(1000)).optional(),
    /** Mã hình minh họa trong `fixtures/figures`. */
    figureId: IdSchema.optional(),
  })
  .superRefine((question, ctx) => {
    // Ràng buộc chéo trắc nghiệm/tự luận: kiểm tra lại bằng đúng schema của AI.
    const check = GeneratedQuestionSchema.safeParse(toGeneratedFields(question))
    if (check.success) return
    for (const issue of check.error.issues) {
      ctx.addIssue({ code: 'custom', path: issue.path, message: issue.message })
    }
  })
export type MockQuestionFixture = z.infer<typeof MockQuestionFixtureSchema>

function toGeneratedFields(question: MockQuestionFixture) {
  const {
    id: _id,
    mockVerifyMismatch: _flag,
    mockVerifyAnswer: _answer,
    figureId: _figure,
    ...fields
  } = question
  return fields
}

export const ExamFixtureFileSchema = z.strictObject({
  topicId: TopicIdSchema,
  grade: GradeSchema,
  questions: z.array(MockQuestionFixtureSchema).min(1),
})
export type ExamFixtureFile = z.infer<typeof ExamFixtureFileSchema>

// ---------- Kịch bản phân tích (fixtures/analyses/scenarios.yaml) ----------

/** Điều kiện chọn kịch bản; trường nào có mặt thì phải thỏa. Kịch bản khớp nhiều điều kiện nhất thắng. */
export const AnalysisWhenSchema = z.strictObject({
  fit: FitSchema.optional(),
  kind: ExamKindSchema.optional(),
  /** Tỉ lệ đúng ≥ giá trị này. */
  accuracyMin: RatioSchema.optional(),
  /** Tỉ lệ đúng ≤ giá trị này. */
  accuracyMax: RatioSchema.optional(),
  /** Có (true) / không có (false) câu nào được gia sư ghi chú. */
  hasNotes: z.boolean().optional(),
  /** Số câu bỏ trống tối thiểu. */
  skippedMin: z.number().int().min(1).optional(),
  /** Mọi câu trắc nghiệm đều sai hoặc bỏ trống (cần ≥ 1 câu trắc nghiệm). */
  mcqAllWrong: z.boolean().optional(),
  /** Mọi câu tự luận đều sai hoặc bỏ trống (cần ≥ 1 câu tự luận). */
  essayAllWrong: z.boolean().optional(),
  /** Chỉ sai/bỏ trống ở câu Khó (cần ≥ 1 câu chưa đúng). */
  onlyHardWrong: z.boolean().optional(),
  /** Có ít nhất chừng này câu chưa đúng thuộc cùng một kỹ năng (lỗi thật sự lặp lại). */
  sameSkillMissedMin: z.number().int().min(2).optional(),
  /** Ghi chú (hoặc nhãn lỗi) của một câu sai có chứa một trong các cụm từ này. */
  noteKeywords: z.array(z.string().trim().min(2)).min(1).optional(),
})
export type AnalysisWhen = z.infer<typeof AnalysisWhenSchema>

export const AnalysisScenarioSchema = z.strictObject({
  id: IdSchema,
  when: AnalysisWhenSchema.default({}),
  /** Tình huống đặc biệt (> 0) được xét trước lưới chung vừa sức × tỉ lệ đúng × ghi chú. */
  priority: z.number().int().min(0).default(0),
  overview: TemplateTextSchema,
  patterns: z.array(TemplateTextSchema).max(4),
  nextSuggestion: TemplateTextSchema,
  /** Nhận xét cho câu sai có ghi chú; không có thì dùng `itemNotes.withNote`. */
  itemNote: TemplateTextSchema.optional(),
})
export type AnalysisScenario = z.infer<typeof AnalysisScenarioSchema>

export const AnalysisFixtureFileSchema = z.strictObject({
  /** Nhận xét từng câu dùng chung cho mọi kịch bản. */
  itemNotes: z.strictObject({
    /** Câu sai, có ghi chú của gia sư. */
    withNote: TemplateTextSchema,
    /** Câu sai, không ghi chú: phải nói rõ là chưa đủ thông tin (F08). */
    noNote: TemplateTextSchema,
    /** Câu bỏ trống. */
    skipped: TemplateTextSchema,
    /** Câu đúng nhưng có ghi chú. */
    correctWithNote: TemplateTextSchema,
  }),
  scenarios: z.array(AnalysisScenarioSchema).min(1),
})
export type AnalysisFixtureFile = z.infer<typeof AnalysisFixtureFileSchema>

// ---------- Mẫu tin nhắn phụ huynh (fixtures/reports/templates.yaml) ----------

/** Xu hướng trong kỳ, tính từ tỉ lệ đúng đầu kỳ/cuối kỳ. `new` = chưa đủ dữ liệu. */
export const ReportTrendSchema = z.enum(['up', 'flat', 'down', 'new'])
export type ReportTrend = z.infer<typeof ReportTrendSchema>

export const ReportWhenSchema = z.strictObject({
  trend: ReportTrendSchema.optional(),
  grades: z.array(GradeSchema).min(1).optional(),
  /** Tháng (1–12, giờ Việt Nam) của ngày cuối kỳ, ví dụ mùa thi. */
  months: z.array(z.number().int().min(1).max(12)).min(1).optional(),
})
export type ReportWhen = z.infer<typeof ReportWhenSchema>

export const ReportLengthSchema = z.enum(['short', 'full'])

export const ReportTemplateSchema = z.strictObject({
  id: IdSchema,
  when: ReportWhenSchema.default({}),
  length: ReportLengthSchema,
  /** Chỉ dùng với các cách xưng hô này; bỏ trống = mọi cách xưng hô. */
  addressTerms: z.array(AddressTermSchema).min(1).optional(),
  text: TemplateTextSchema,
})
export type ReportTemplate = z.infer<typeof ReportTemplateSchema>

export const ReportFixtureFileSchema = z.strictObject({
  templates: z.array(ReportTemplateSchema).min(1),
})
export type ReportFixtureFile = z.infer<typeof ReportFixtureFileSchema>

// ---------- Kịch bản chấm ảnh (fixtures/photo-grading/scenarios.yaml) ----------

const PhotoItemRuleShape = {
  status: ResultStatusSchema,
  /** Trắc nghiệm: em chọn đáp án đúng hay một phương án nhiễu. */
  choose: z.enum(['answer', 'distractor']).optional(),
  wrongStep: TemplateTextSchema.optional(),
  reason: TemplateTextSchema.optional(),
  confidence: RatioSchema,
}

export const PhotoItemRuleSchema = z.strictObject(PhotoItemRuleShape)
export type PhotoItemRule = z.infer<typeof PhotoItemRuleSchema>

/** Câu được áp dụng quy tắc riêng trong một kịch bản. */
export const PhotoSelectorSchema = z.enum([
  'first',
  'last',
  'firstMcq',
  'lastMcq',
  'firstEssay',
  'lastEssay',
  'hardest',
])
export type PhotoSelector = z.infer<typeof PhotoSelectorSchema>

export const PhotoScenarioSchema = z.strictObject({
  id: IdSchema,
  /** Trọng số khi chọn ngẫu nhiên giữa các kịch bản phù hợp. */
  weight: z.number().positive().default(1),
  when: z
    .strictObject({
      needsMcq: z.boolean().optional(),
      needsEssay: z.boolean().optional(),
      minQuestions: z.number().int().min(1).optional(),
    })
    .default({}),
  /** Quy tắc cho mọi câu không bị ghi đè. */
  default: PhotoItemRuleSchema,
  overrides: z
    .array(z.strictObject({ select: PhotoSelectorSchema, ...PhotoItemRuleShape }))
    .default([]),
})
export type PhotoScenario = z.infer<typeof PhotoScenarioSchema>

export const PhotoFixtureFileSchema = z.strictObject({
  scenarios: z.array(PhotoScenarioSchema).min(1),
})
export type PhotoFixtureFile = z.infer<typeof PhotoFixtureFileSchema>

// ---------- Tiêu đề và lời giải thích của đề (fixtures/generation/rationales.yaml) ----------

/** Hướng điều chỉnh độ khó so với đề trước (theo `suggestionShift` của F04). */
export const DirectionSchema = z.enum(['easier', 'same', 'harder'])
export type Direction = z.infer<typeof DirectionSchema>

export const GenerationWhenSchema = z.strictObject({
  kind: GeneratedExamKindSchema.optional(),
  direction: DirectionSchema.optional(),
  hasFocus: z.boolean().optional(),
  hasNotes: z.boolean().optional(),
  hasGaps: z.boolean().optional(),
  hasHistory: z.boolean().optional(),
})
export type GenerationWhen = z.infer<typeof GenerationWhenSchema>

/** Khía cạnh một dòng giải thích nói tới; mock lấy tối đa một dòng cho mỗi khía cạnh. */
export const RationaleAspectSchema = z.enum(['level', 'target', 'notes', 'structure'])

const GenerationLineSchema = z.strictObject({
  id: IdSchema,
  aspect: RationaleAspectSchema.optional(),
  when: GenerationWhenSchema.default({}),
  text: TemplateTextSchema,
})
export type GenerationLine = z.infer<typeof GenerationLineSchema>

export const GenerationFixtureFileSchema = z.strictObject({
  titles: z.array(GenerationLineSchema).min(1),
  rationales: z.array(GenerationLineSchema).min(1),
})
export type GenerationFixtureFile = z.infer<typeof GenerationFixtureFileSchema>

// ---------- Hình minh họa (fixtures/figures/*.yaml, bước 7) ----------

export const FigureFixtureSchema = z.strictObject({
  id: IdSchema,
  questionId: IdSchema,
  svg: SvgMarkupSchema,
  alt: z.string().trim().min(1).max(300),
})
export type FigureFixture = z.infer<typeof FigureFixtureSchema>

export const FigureFixtureFileSchema = z.strictObject({
  figures: z.array(FigureFixtureSchema).min(1),
})

// ---------- Biến được phép trong từng loại mẫu ----------

/** Biến của kịch bản phân tích; dòng đầu luôn có giá trị. */
export const ANALYSIS_VARIABLES = [
  'ten',
  'lop',
  'ti_le',
  'so_dung',
  'tong_cau',
  'chu_de',
  'ky_nang_yeu_1',
  'ky_nang_yeu_2',
  'ky_nang_tot',
  'ghi_chu_noi_bat',
  'so_bo_trong',
  'thoi_gian',
] as const
export const ANALYSIS_ALWAYS = ['ten', 'lop', 'ti_le', 'so_dung', 'tong_cau', 'chu_de'] as const

/** Biến của nhận xét từng câu. */
export const ITEM_VARIABLES = ['ten', 'cau', 'ky_nang', 'muc', 'ghi_chu', 'loi'] as const
export const ITEM_ALWAYS = ['ten', 'cau', 'ky_nang', 'muc'] as const

export const REPORT_VARIABLES = [
  'xung_ho',
  'Xung_ho',
  'ten_goi',
  'lop',
  'so_buoi',
  'ti_le_dau',
  'ti_le_cuoi',
  'ky_nang_da_lap',
  'so_ky_nang_da_lap',
  'ky_nang_dang_luyen',
  'ky_nang_con_hong',
  'ke_hoach',
] as const
export const REPORT_ALWAYS = ['xung_ho', 'Xung_ho', 'ten_goi', 'lop', 'so_buoi'] as const

export const PHOTO_VARIABLES = ['cau', 'dap_an', 'phuong_an', 'loi', 'ky_nang'] as const
export const PHOTO_ALWAYS = ['cau', 'dap_an', 'ky_nang'] as const

export const GENERATION_VARIABLES = [
  'chu_de',
  'lop',
  'so_cau',
  'tap_trung',
  'ky_nang_hong',
  'muc_ghi_chu',
  'loi_hay_mac',
] as const
export const GENERATION_ALWAYS = ['chu_de', 'lop', 'so_cau'] as const
