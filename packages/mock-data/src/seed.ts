/**
 * Dữ liệu học sinh demo (`seed/demo-students.yaml`, docs/05 §8): schema, nạp và kiểm tra tham chiếu.
 * File chỉ mô tả "chuyện đã xảy ra" (đề nào, em làm ra sao); apps/api dựng thành bản ghi CSDL.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { getError, getTopic } from '@dvs/curriculum'
import {
  AddressTermSchema,
  type ChoiceLetter,
  ChoiceLetterSchema,
  ErrorIdSchema,
  EXAM_MAX_QUESTIONS,
  EXAM_MIN_QUESTIONS,
  FitSchema,
  GeneratedExamKindSchema,
  GradeSchema,
  IdSchema,
  RATIONALE_MAX_ITEMS,
  RESULT_NOTE_MAX,
  ResultStatusSchema,
  STUDENT_NAME_MAX,
  StudentNotesSchema,
  TopicIdSchema,
} from '@dvs/shared'
import { parse as parseYaml } from 'yaml'
import { z } from 'zod'
import type { FixtureIssue, MockData } from './loader'
import { ReportLengthSchema } from './schemas'

const SEED_FILE = 'seed/demo-students.yaml'
const SEED_PATH = fileURLToPath(new URL(`../${SEED_FILE}`, import.meta.url))
const HUE_MAX = 360

const DaysAgoSchema = z.number().int().min(1).max(365)

const DemoResultSchema = z.preprocess(
  (value) => (value === 'correct' ? { status: 'correct' } : value),
  z.strictObject({
    status: ResultStatusSchema,
    note: z.string().trim().min(1).max(RESULT_NOTE_MAX).optional(),
    /** Phương án em khoanh; chỉ ghi khi khác đáp án. */
    chosen: ChoiceLetterSchema.optional(),
    /** Mã lỗi của câu tự luận; trắc nghiệm tự lấy từ `distractors`. */
    error: ErrorIdSchema.optional(),
  }),
)
export type DemoResult = z.infer<typeof DemoResultSchema>

const DemoGradingSchema = z.strictObject({
  daysAgo: DaysAgoSchema,
  fit: FitSchema,
  /** Thời gian gia sư chấm (giây). */
  durationSec: z.number().int().positive(),
  results: z.record(IdSchema, DemoResultSchema),
})
export type DemoGrading = z.infer<typeof DemoGradingSchema>

const DemoExamSchema = z.strictObject({
  id: IdSchema,
  kind: GeneratedExamKindSchema,
  title: z.string().trim().min(1).max(200),
  topicIds: z.array(TopicIdSchema).min(1),
  focusText: z.string().trim().min(1).max(500).optional(),
  daysAgo: DaysAgoSchema,
  rationale: z.array(z.string().trim().min(1).max(400)).max(RATIONALE_MAX_ITEMS),
  /** Đã chạy kiểm tra chéo đáp án (giả lập). */
  verified: z.boolean().default(false),
  questions: z.array(IdSchema).min(EXAM_MIN_QUESTIONS).max(EXAM_MAX_QUESTIONS),
  grading: DemoGradingSchema.optional(),
})
export type DemoExam = z.infer<typeof DemoExamSchema>

const DemoReportSchema = z.strictObject({
  id: IdSchema,
  daysAgo: DaysAgoSchema,
  periodDays: z.number().int().min(1).max(365),
  addressTerm: AddressTermSchema,
  length: ReportLengthSchema,
  shareToken: z.string().trim().min(1),
})

const DemoStudentSchema = z.strictObject({
  id: IdSchema,
  name: z.string().trim().min(1).max(STUDENT_NAME_MAX),
  grade: GradeSchema,
  avatarHue: z.number().min(0).max(HUE_MAX),
  createdDaysAgo: DaysAgoSchema,
  notes: StudentNotesSchema,
  /** Cũ → mới. */
  exams: z.array(DemoExamSchema).min(1),
  report: DemoReportSchema.optional(),
})
export type DemoStudent = z.infer<typeof DemoStudentSchema>

export const DemoSeedSchema = z.strictObject({ students: z.array(DemoStudentSchema).min(1) })
export type DemoSeed = z.infer<typeof DemoSeedSchema>

/** Đọc file seed; sai schema thì ném `ZodError`. */
export function loadDemoSeed(path: string = SEED_PATH): DemoSeed {
  return DemoSeedSchema.parse(parseYaml(readFileSync(path, 'utf8')))
}

type Report = (path: string, message: string) => void

function checkResult(id: string, result: DemoResult, data: MockData, report: Report): void {
  const question = data.questionById.get(id)
  if (!question) return
  const wrongMcq = question.type === 'mcq' && result.status === 'wrong'
  if (wrongMcq !== (result.chosen !== undefined)) {
    report(id, 'Ghi `chosen` khi và chỉ khi câu trắc nghiệm bị sai.')
  }
  if (result.chosen === (question.answer as ChoiceLetter)) {
    report(id, 'Phương án em khoanh trùng đáp án thì không thể là câu sai.')
  }
  if (result.error && getError(result.error)?.skillId !== question.skillId) {
    report(id, `Mã lỗi ${result.error} không thuộc kỹ năng của câu.`)
  }
}

function checkExam(student: DemoStudent, exam: DemoExam, data: MockData, report: Report): void {
  for (const topicId of exam.topicIds) {
    if (!getTopic(topicId)) report(exam.id, `Chủ đề ${topicId} không tồn tại.`)
  }
  for (const id of exam.questions) {
    const question = data.questionById.get(id)
    if (!question) report(exam.id, `Không có câu ${id} trong kho mẫu.`)
    else if (question.grade !== student.grade || !exam.topicIds.includes(question.topicId)) {
      report(exam.id, `Câu ${id} không thuộc lớp hoặc chủ đề của đề.`)
    }
  }
  if (!exam.grading) return
  const graded = Object.keys(exam.grading.results)
  const missing = exam.questions.filter((id) => !graded.includes(id))
  const extra = graded.filter((id) => !exam.questions.includes(id))
  if (missing.length > 0) report(exam.id, `Thiếu kết quả chấm (R2): ${missing.join(', ')}.`)
  if (extra.length > 0) report(exam.id, `Kết quả của câu không có trong đề: ${extra.join(', ')}.`)
  if (exam.grading.daysAgo > exam.daysAgo) report(exam.id, 'Chấm trước khi soạn đề.')
  for (const [id, result] of Object.entries(exam.grading.results)) {
    checkResult(id, result, data, (path, message) => report(`${exam.id}.${path}`, message))
  }
}

/** Kiểm tra mọi tham chiếu của dữ liệu demo tới kho câu mẫu và chương trình. */
export function validateDemoSeed(seed: DemoSeed, data: MockData): FixtureIssue[] {
  const issues: FixtureIssue[] = []
  const report: Report = (path, message) => issues.push({ file: SEED_FILE, path, message })
  const ids = seed.students.flatMap((s) => [
    s.id,
    ...s.exams.map((exam) => exam.id),
    ...(s.report ? [s.report.id] : []),
  ])
  if (new Set(ids).size !== ids.length) report('', 'Mã học sinh, đề hoặc báo cáo bị trùng.')
  for (const student of seed.students) {
    const used = student.exams.flatMap((exam) => exam.questions)
    if (new Set(used).size !== used.length) report(student.id, 'Một câu bị giao hai lần cho em.')
    for (const exam of student.exams) checkExam(student, exam, data, report)
  }
  return issues
}
