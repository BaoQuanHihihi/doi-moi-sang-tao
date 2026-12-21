/**
 * Đầu vào và đầu ra của lớp AI (packages/ai). Provider thật chuyển các schema đầu ra
 * sang JSON Schema bằng `toJsonSchema` để dùng structured output, rồi `parse` lại kết quả (R8).
 */
import { z } from 'zod'
import {
  ATTACHMENTS_MAX,
  EXAM_MAX_QUESTIONS,
  HISTORY_DIGEST_MAX,
  PARENT_MESSAGE_MAX,
  PHOTO_IMAGES_MAX,
  RATIONALE_MAX_ITEMS,
  RECENT_QUESTIONS_MAX,
  RESULT_NOTE_MAX,
  STUDENT_NAME_MAX,
} from '../constants'
import {
  GradeSchema,
  IdSchema,
  RatioSchema,
  SkillIdSchema,
  SvgMarkupSchema,
  TopicIdSchema,
} from './common'
import {
  AddressTermSchema,
  ChoiceLetterSchema,
  ExamKindSchema,
  FitSchema,
  GeneratedExamKindSchema,
  LevelSchema,
  QuestionTypeSchema,
  ResultStatusSchema,
} from './enums'
import { ExamMixSchema } from './mix'
import { GeneratedQuestionSchema } from './question'
import { checkQuestionShape, questionContentShape } from './question-shape'
import { ReportSummarySchema } from './report'
import { StudentNotesSchema } from './student'

// ---------- Ngữ cảnh dùng chung ----------

/** Thông tin học sinh gửi cho AI: chỉ tên gọi, không gửi họ tên đầy đủ (docs/01 §7). */
export const AiStudentContextSchema = z.object({
  displayName: z.string().trim().min(1).max(STUDENT_NAME_MAX),
  grade: GradeSchema,
  notes: StudentNotesSchema,
})
export type AiStudentContext = z.infer<typeof AiStudentContextSchema>

/** Định dạng ảnh được chấp nhận (F13, F14). */
export const ImageMediaTypeSchema = z.enum(['image/png', 'image/jpeg', 'image/webp'])
export type ImageMediaType = z.infer<typeof ImageMediaTypeSchema>

/** Một ảnh gửi cho AI dưới dạng base64. */
export const ImageInputSchema = z.object({
  mediaType: ImageMediaTypeSchema,
  dataBase64: z.string().min(1),
})
export type ImageInput = z.infer<typeof ImageInputSchema>

const FileNameSchema = z.string().trim().min(1).max(255)

/** File đính kèm khi soạn đề (F13): ảnh, PDF, hoặc văn bản đã trích từ Word. */
export const AttachmentSchema = z.discriminatedUnion('kind', [
  ImageInputSchema.extend({ kind: z.literal('image'), name: FileNameSchema }),
  z.object({ kind: z.literal('pdf'), name: FileNameSchema, dataBase64: z.string().min(1) }),
  z.object({ kind: z.literal('text'), name: FileNameSchema, text: z.string().min(1).max(50_000) }),
])
export type Attachment = z.infer<typeof AttachmentSchema>

// ---------- Soạn đề (F03) ----------

/** Lỗi riêng gia sư đã ghi (F12), gợi ý thêm cho phương án nhiễu khi soạn đề. */
export const AiCustomErrorSchema = z.object({
  skillId: SkillIdSchema,
  label: z.string().trim().min(1).max(160),
  wrongExample: z.string().trim().min(1).max(300).optional(),
})
export type AiCustomError = z.infer<typeof AiCustomErrorSchema>

/** Câu đã giao gần đây, gửi kèm để AI tránh lặp; `sourceId` giúp mock loại đúng câu. */
export const RecentQuestionSchema = z.object({
  text: z.string().trim().min(1).max(4000),
  sourceId: IdSchema.optional(),
})
export type RecentQuestion = z.infer<typeof RecentQuestionSchema>

/** Yêu cầu soạn đề gửi cho provider AI. */
export const GenerateExamInputSchema = z
  .object({
    /** Dùng làm hạt giống trộn câu của mock; không đưa vào câu lệnh AI. */
    studentId: IdSchema,
    student: AiStudentContextSchema,
    kind: GeneratedExamKindSchema,
    gradeOfContent: GradeSchema,
    topicIds: z.array(TopicIdSchema).max(20),
    /** "Nội dung khác" ngoài mục lục. */
    customTopic: z.string().trim().min(1).max(300).optional(),
    /** Kỹ năng gia sư chọn; rỗng nghĩa là mọi kỹ năng của các chủ đề đã chọn. */
    skillIds: z.array(SkillIdSchema).max(100),
    /** Kỹ năng đang hổng của em (ưu tiên nhắm tới). */
    gapSkillIds: z.array(SkillIdSchema).max(100).default([]),
    mix: ExamMixSchema,
    /** Bậc điều chỉnh độ khó theo quy tắc F04 (−2…+2); không có với đề đầu vào. */
    suggestionShift: z.number().int().min(-2).max(2).optional(),
    /** Lý do gợi ý độ khó (F04), đưa vào câu lệnh để AI hiểu vì sao có cơ cấu này. */
    suggestionReasons: z.array(z.string().trim().min(1).max(300)).max(10).default([]),
    focusText: z.string().trim().min(1).max(500).optional(),
    requestText: z.string().trim().min(1).max(2000).optional(),
    /** Tóm tắt 2 đề đã chấm gần nhất (historyDigest ở packages/core). */
    historyDigest: z.string().trim().min(1).max(HISTORY_DIGEST_MAX).optional(),
    recentQuestions: z.array(RecentQuestionSchema).max(RECENT_QUESTIONS_MAX).default([]),
    /** Lỗi riêng của gia sư thuộc các kỹ năng trong đề (F12). */
    customErrors: z.array(AiCustomErrorSchema).max(50).default([]),
    attachments: z.array(AttachmentSchema).max(ATTACHMENTS_MAX).default([]),
  })
  .refine((input) => input.topicIds.length > 0 || input.customTopic !== undefined, {
    path: ['topicIds'],
    message: 'Chọn ít nhất một chủ đề hoặc nhập nội dung khác.',
  })
export type GenerateExamInput = z.infer<typeof GenerateExamInputSchema>

/** Đề do AI soạn: tiêu đề, lý do điều chỉnh (≤ 3 ý) và các câu hỏi. */
export const GeneratedExamSchema = z.object({
  title: z.string().trim().min(1).max(200),
  rationale: z.array(z.string().trim().min(1).max(400)).max(RATIONALE_MAX_ITEMS),
  /** Không ép đúng số câu ở đây: thiếu thì gọi bổ sung, thừa thì cắt (F03). */
  questions: z.array(GeneratedQuestionSchema).min(1),
})
export type GeneratedExam = z.infer<typeof GeneratedExamSchema>

// ---------- Kiểm tra chéo đáp án (F06) ----------

/** Câu gửi cho AI giải độc lập: không kèm đáp án và lời giải. */
export const SolveQuestionSchema = z
  .object({
    id: IdSchema,
    /** Mã câu gốc (ngân hàng/dữ liệu mẫu) nếu có; chỉ mock dùng, không đưa vào câu lệnh. */
    sourceId: IdSchema.optional(),
    type: questionContentShape.type,
    text: questionContentShape.text,
    choices: questionContentShape.choices,
  })
  .superRefine(checkQuestionShape)
export type SolveQuestion = z.infer<typeof SolveQuestionSchema>

export const SolveInputSchema = z.object({
  gradeOfContent: GradeSchema,
  questions: z.array(SolveQuestionSchema).min(1).max(EXAM_MAX_QUESTIONS),
})
export type SolveInput = z.infer<typeof SolveInputSchema>

/** Đáp án cuối AI tìm được cho từng câu (trắc nghiệm: chữ cái A–D). */
export const SolveOutputSchema = z.object({
  answers: z.array(
    z.object({
      questionId: IdSchema,
      answer: z.string().trim().min(1).max(1000),
      /** Vài bước giải ngắn, giúp gia sư đối chiếu khi lệch đáp án. */
      work: z.string().trim().min(1).max(1500).optional(),
    }),
  ),
})
export type SolveOutput = z.infer<typeof SolveOutputSchema>

// ---------- Phân tích lỗi (F08) ----------

/** Kết quả một câu gửi cho AI phân tích. */
export const AnalyzeItemSchema = z.object({
  questionId: IdSchema,
  position: z.number().int().nonnegative(),
  type: QuestionTypeSchema,
  level: LevelSchema,
  skillId: SkillIdSchema,
  skillTitle: z.string().trim().min(1).optional(),
  status: ResultStatusSchema,
  note: z.string().trim().min(1).max(RESULT_NOTE_MAX).optional(),
  /** Nội dung câu: chỉ gửi với câu sai, bỏ trống hoặc có ghi chú. */
  text: z.string().trim().min(1).max(4000).optional(),
  answer: z.string().trim().min(1).max(1000).optional(),
  chosenOption: ChoiceLetterSchema.optional(),
  /** Nhãn lỗi thường gặp gia sư đã chọn. */
  errorLabel: z.string().trim().min(1).max(160).optional(),
})
export type AnalyzeItem = z.infer<typeof AnalyzeItemSchema>

export const AnalyzeInputSchema = z.object({
  student: AiStudentContextSchema,
  examTitle: z.string().trim().min(1).max(200),
  kind: ExamKindSchema,
  topicIds: z.array(TopicIdSchema),
  fit: FitSchema,
  durationSec: z.number().int().nonnegative().optional(),
  results: z.array(AnalyzeItemSchema).min(1).max(EXAM_MAX_QUESTIONS),
})
export type AnalyzeInput = z.infer<typeof AnalyzeInputSchema>

// ---------- Tin nhắn phụ huynh (F10) ----------

export const ReportInputSchema = z.object({
  summary: ReportSummarySchema,
  addressTerm: AddressTermSchema,
  length: z.enum(['short', 'full']).default('full'),
})
export type ReportInput = z.infer<typeof ReportInputSchema>

/** Tin nhắn ngắn, lịch sự, tối đa 900 ký tự. */
export const ParentMessageOutputSchema = z.object({
  message: z.string().trim().min(1).max(PARENT_MESSAGE_MAX),
})
export type ParentMessageOutput = z.infer<typeof ParentMessageOutputSchema>

// ---------- Chấm từ ảnh (F14) ----------

/** Câu gửi kèm ảnh bài làm: có đáp án, lời giải và phương án nhiễu để AI đối chiếu. */
export const PhotoGradeQuestionSchema = z
  .object({
    id: IdSchema,
    position: z.number().int().nonnegative(),
    type: questionContentShape.type,
    level: questionContentShape.level,
    /** Kỹ năng của câu: giúp đối chiếu với lỗi thường gặp khi tìm nguyên nhân sai. */
    skillId: questionContentShape.skillId,
    text: questionContentShape.text,
    choices: questionContentShape.choices,
    answer: questionContentShape.answer,
    solution: questionContentShape.solution,
    distractors: questionContentShape.distractors,
  })
  .superRefine(checkQuestionShape)
export type PhotoGradeQuestion = z.infer<typeof PhotoGradeQuestionSchema>

export const PhotoGradeInputSchema = z.object({
  questions: z.array(PhotoGradeQuestionSchema).min(1).max(EXAM_MAX_QUESTIONS),
  images: z.array(ImageInputSchema).min(1).max(PHOTO_IMAGES_MAX),
})
export type PhotoGradeInput = z.infer<typeof PhotoGradeInputSchema>

/** Đề xuất chấm cho một câu; gia sư phải duyệt trước khi lưu. */
export const PhotoGradeItemSchema = z.object({
  questionId: IdSchema,
  status: ResultStatusSchema,
  chosenOption: ChoiceLetterSchema.optional(),
  /** Bước làm sai đầu tiên. */
  wrongStep: z.string().trim().min(1).max(300).optional(),
  /** Nguyên nhân sai (ngắn). */
  reason: z.string().trim().min(1).max(300).optional(),
  /** Độ tin cậy 0–1; thấp thì giao diện làm nổi bật. */
  confidence: RatioSchema,
})
export type PhotoGradeItem = z.infer<typeof PhotoGradeItemSchema>

export const PhotoGradeOutputSchema = z.object({
  items: z.array(PhotoGradeItemSchema),
})
export type PhotoGradeOutput = z.infer<typeof PhotoGradeOutputSchema>

// ---------- Hình minh họa (P2) ----------

export const FigureInputSchema = z.object({
  questionText: z.string().trim().min(1).max(4000),
  gradeOfContent: GradeSchema,
  /** Mô tả thêm của gia sư về hình cần vẽ. */
  hint: z.string().trim().min(1).max(500).optional(),
})
export type FigureInput = z.infer<typeof FigureInputSchema>

export const FigureOutputSchema = z.object({
  /** Mã SVG; server làm sạch trước khi lưu. */
  svg: SvgMarkupSchema,
  /** Mô tả hình cho trình đọc màn hình (aria-label). */
  alt: z.string().trim().min(1).max(300),
})
export type FigureOutput = z.infer<typeof FigureOutputSchema>
