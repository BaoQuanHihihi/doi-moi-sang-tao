/**
 * Đọc đề, câu hỏi, kết quả chấm từ CSDL và đổi sang kiểu của @dvs/shared
 * (`null` của CSDL → vắng mặt với các trường `.optional()`).
 */
import { type ExamStats, examSignature, examStats } from '@dvs/core'
import {
  type Analysis,
  AnalysisSchema,
  type Exam,
  ExamSchema,
  type Fit,
  type Grading,
  GradingSchema,
  type Question,
  type QuestionResult,
  QuestionSchema,
} from '@dvs/shared'
import { and, asc, desc, eq, inArray } from 'drizzle-orm'
import type { Db } from '../db/client'
import {
  analyses,
  exams,
  gradings,
  questionResults,
  questions,
  students,
  verifications,
} from '../db/schema'
import { type ExamRow, findExam } from './ownership'

export type QuestionRow = typeof questions.$inferSelect
export type GradingRow = typeof gradings.$inferSelect
type ResultRow = typeof questionResults.$inferSelect

const optional = <T>(value: T | null): T | undefined => value ?? undefined

export function toQuestion(row: QuestionRow): Question {
  return QuestionSchema.parse({
    ...row,
    choices: optional(row.choices),
    distractors: optional(row.distractors),
    figureSvg: optional(row.figureSvg),
    verifyAiAnswer: optional(row.verifyAiAnswer),
  })
}

export function toExam(row: ExamRow, questionRows: readonly QuestionRow[]): Exam {
  return ExamSchema.parse({
    ...row,
    customTopic: optional(row.customTopic),
    focusText: optional(row.focusText),
    requestText: optional(row.requestText),
    questions: questionRows.map(toQuestion),
  })
}

function toResult(row: ResultRow): QuestionResult {
  return {
    questionId: row.questionId,
    status: row.status,
    ...(row.note ? { note: row.note } : {}),
    ...(row.chosenOption ? { chosenOption: row.chosenOption } : {}),
    ...(row.errorId ? { errorId: row.errorId } : {}),
  }
}

export function loadQuestions(db: Db, examId: string): Promise<QuestionRow[]> {
  return db
    .select()
    .from(questions)
    .where(eq(questions.examId, examId))
    .orderBy(asc(questions.position))
}

export async function loadGrading(db: Db, examId: string): Promise<Grading | null> {
  const [row] = await db.select().from(gradings).where(eq(gradings.examId, examId)).limit(1)
  if (!row) return null
  const results = await db
    .select()
    .from(questionResults)
    .where(eq(questionResults.gradingId, row.id))
  return GradingSchema.parse({ ...row, results: results.map(toResult) })
}

export async function loadAnalysis(db: Db, examId: string): Promise<Analysis | null> {
  const [row] = await db
    .select()
    .from(analyses)
    .where(eq(analyses.examId, examId))
    .orderBy(desc(analyses.createdAt))
    .limit(1)
  return row ? AnalysisSchema.parse(row) : null
}

export function loadVerification(db: Db, examId: string) {
  return db
    .select()
    .from(verifications)
    .where(eq(verifications.examId, examId))
    .orderBy(desc(verifications.createdAt))
    .limit(1)
    .then((rows) => rows[0] ?? null)
}

export interface VerificationInfo {
  createdAt: number
  /** Nội dung đề còn đúng như lúc kiểm tra chéo; `false` = "đã cũ" (R3). */
  current: boolean
}

export interface ExamDetail {
  student: { id: string; name: string; grade: Exam['gradeOfContent'] }
  exam: Exam
  grading: Grading | null
  analysis: Analysis | null
  verification: VerificationInfo | null
}

export async function loadExamDetail(db: Db, tutorId: string, id: string): Promise<ExamDetail> {
  const row = await findExam(db, tutorId, id)
  const [questionRows, grading, analysis, verification, [student]] = await Promise.all([
    loadQuestions(db, id),
    loadGrading(db, id),
    loadAnalysis(db, id),
    loadVerification(db, id),
    db
      .select({ id: students.id, name: students.name, grade: students.grade })
      .from(students)
      .where(and(eq(students.id, row.studentId), eq(students.tutorId, tutorId))),
  ])
  if (!student) throw new Error(`Đề ${id} không có học sinh.`)
  const exam = toExam(row, questionRows)
  return {
    student,
    exam,
    grading,
    analysis,
    verification: verification && {
      createdAt: verification.createdAt,
      current: verification.signature === examSignature(exam.questions),
    },
  }
}

/** Đề đã chấm, đủ cho mọi hàm của @dvs/core (gợi ý, bản đồ lỗ hổng, tóm tắt, báo cáo). */
export interface GradedRecord {
  studentId: string
  exam: Pick<ExamRow, 'id' | 'title' | 'topicIds'> & {
    customTopic?: string | undefined
    questions: Pick<QuestionRow, 'id' | 'level' | 'skillId'>[]
  }
  grading: { gradedAt: number; fit: Fit; durationSec: number; results: QuestionResult[] }
  analysis: typeof analyses.$inferSelect | null
}

function groupBy<T>(items: readonly T[], key: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item])
  return groups
}

/** Mọi đề đã chấm của các học sinh, cũ → mới. Bốn truy vấn cho dù có bao nhiêu đề. */
export async function loadGradedRecords(
  db: Db,
  tutorId: string,
  studentIds: readonly string[],
): Promise<GradedRecord[]> {
  if (studentIds.length === 0) return []
  const rows = await db
    .select({ exam: exams, grading: gradings })
    .from(gradings)
    .innerJoin(exams, eq(gradings.examId, exams.id))
    .where(and(eq(exams.tutorId, tutorId), inArray(exams.studentId, [...studentIds])))
    .orderBy(asc(gradings.gradedAt), asc(exams.createdAt))
  if (rows.length === 0) return []
  const examIds = rows.map(({ exam }) => exam.id)
  const [questionRows, resultRows, analysisRows] = await Promise.all([
    db
      .select({
        id: questions.id,
        examId: questions.examId,
        level: questions.level,
        skillId: questions.skillId,
      })
      .from(questions)
      .where(inArray(questions.examId, examIds))
      .orderBy(asc(questions.position)),
    db
      .select()
      .from(questionResults)
      .where(
        inArray(
          questionResults.gradingId,
          rows.map(({ grading }) => grading.id),
        ),
      ),
    db
      .select()
      .from(analyses)
      .where(inArray(analyses.examId, examIds))
      .orderBy(asc(analyses.createdAt)),
  ])
  const questionsByExam = groupBy(questionRows, (row) => row.examId)
  const resultsByGrading = groupBy(resultRows, (row) => row.gradingId)
  const analysisByExam = new Map(analysisRows.map((row) => [row.examId, row]))
  return rows.map(({ exam, grading }) => ({
    studentId: exam.studentId,
    exam: {
      id: exam.id,
      title: exam.title,
      topicIds: exam.topicIds,
      customTopic: optional(exam.customTopic),
      questions: questionsByExam.get(exam.id) ?? [],
    },
    grading: {
      gradedAt: grading.gradedAt,
      fit: grading.fit,
      durationSec: grading.durationSec,
      results: (resultsByGrading.get(grading.id) ?? []).map(toResult),
    },
    analysis: analysisByExam.get(exam.id) ?? null,
  }))
}

export interface ExamListItem {
  id: string
  studentId: string
  studentName: string
  kind: ExamRow['kind']
  title: string
  gradeOfContent: ExamRow['gradeOfContent']
  topicIds: string[]
  createdAt: number
  questionCount: number
  /** Số câu lệch đáp án ở lần kiểm tra chéo gần nhất. */
  mismatchCount: number
  /** `null` = chưa chấm. */
  graded: (Omit<ExamStats, 'total'> & { fit: Fit; gradedAt: number }) | null
}

/** Danh sách đề của gia sư (hoặc của một em), mới nhất trước. */
export async function listExams(
  db: Db,
  tutorId: string,
  studentId?: string,
): Promise<ExamListItem[]> {
  const rows = await db
    .select({ exam: exams, studentName: students.name })
    .from(exams)
    .innerJoin(students, eq(exams.studentId, students.id))
    .where(and(eq(exams.tutorId, tutorId), studentId ? eq(exams.studentId, studentId) : undefined))
    .orderBy(desc(exams.createdAt))
  if (rows.length === 0) return []
  const [questionRows, graded] = await Promise.all([
    db
      .select({ examId: questions.examId, verifyStatus: questions.verifyStatus })
      .from(questions)
      .where(
        inArray(
          questions.examId,
          rows.map(({ exam }) => exam.id),
        ),
      ),
    loadGradedRecords(db, tutorId, [...new Set(rows.map(({ exam }) => exam.studentId))]),
  ])
  const questionsByExam = groupBy(questionRows, (row) => row.examId)
  const gradedByExam = new Map(graded.map((record) => [record.exam.id, record]))
  return rows.map(({ exam, studentName }) => {
    const own = questionsByExam.get(exam.id) ?? []
    const record = gradedByExam.get(exam.id)
    const { total: _total, ...stats } = record
      ? examStats(record.exam, record.grading)
      : { total: 0, correct: 0, wrong: 0, skipped: 0, accuracy: 0 }
    return {
      id: exam.id,
      studentId: exam.studentId,
      studentName,
      kind: exam.kind,
      title: exam.title,
      gradeOfContent: exam.gradeOfContent,
      topicIds: exam.topicIds,
      createdAt: exam.createdAt,
      questionCount: own.length,
      mismatchCount: own.filter((question) => question.verifyStatus === 'mismatch').length,
      graded: record
        ? { ...stats, fit: record.grading.fit, gradedAt: record.grading.gradedAt }
        : null,
    }
  })
}
