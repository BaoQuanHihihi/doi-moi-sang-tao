/**
 * Dựng bản ghi CSDL cho tài khoản demo từ `seed/demo-students.yaml` (docs/05 §8). Không đụng tới CSDL.
 * Gợi ý độ khó, phân tích, kiểm tra chéo và tin nhắn báo cáo đi qua đúng @dvs/core và mock provider,
 * nên dữ liệu demo giống hệt dữ liệu ứng dụng tự sinh ra ở chế độ mock.
 */
import { type AiProvider, createMockProvider } from '@dvs/ai'
import {
  answersMatch,
  attemptsFromGradedExams,
  buildReportSummary,
  computeSkillMap,
  examSignature,
  type GradedExam,
  suggestMix,
} from '@dvs/core'
import { getError } from '@dvs/curriculum'
import {
  type DemoExam,
  type DemoGrading,
  type DemoSeed,
  type DemoStudent,
  loadDemoSeed,
  loadMockData,
  type MockData,
  type MockQuestion,
} from '@dvs/mock-data'
import { AnalyzeInputSchema, type ChoiceLetter, ERROR_ID_PATTERN, type Mix } from '@dvs/shared'
import type * as schema from '../db/schema'

const DAY_MS = 24 * 60 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000
const VN_OFFSET_MS = 7 * HOUR_MS
/** Giờ Việt Nam của các mốc demo: soạn đề, chấm bài rồi gửi báo cáo buổi tối. */
const EXAM_HOUR = 19
const GRADED_HOUR = 20
const REPORT_HOUR = 21

type ExamRow = typeof schema.exams.$inferInsert
type QuestionRow = typeof schema.questions.$inferInsert
type AnalysisRow = typeof schema.analyses.$inferInsert
type ResultRow = typeof schema.questionResults.$inferInsert

export interface DemoRecords {
  students: (typeof schema.students.$inferInsert)[]
  exams: ExamRow[]
  questions: QuestionRow[]
  gradings: (typeof schema.gradings.$inferInsert)[]
  questionResults: ResultRow[]
  analyses: AnalysisRow[]
  verifications: (typeof schema.verifications.$inferInsert)[]
  reports: (typeof schema.reports.$inferInsert)[]
}

export interface DemoSource {
  tutorId: string
  now: number
  seed?: DemoSeed
  data?: MockData
}

interface Context {
  tutorId: string
  now: number
  data: MockData
  ai: AiProvider
}

/** `hour` giờ (Việt Nam) của ngày cách `now` đúng `daysAgo` ngày; luôn ở quá khứ vì daysAgo ≥ 1. */
function vietnamTime(now: number, daysAgo: number, hour: number): number {
  const midnight = Math.floor((now + VN_OFFSET_MS) / DAY_MS) * DAY_MS - VN_OFFSET_MS
  return midnight - daysAgo * DAY_MS + hour * HOUR_MS
}

function mixOf(questions: readonly MockQuestion[]): Mix {
  const count = (type: MockQuestion['type'], level: MockQuestion['level']) =>
    questions.filter((question) => question.type === type && question.level === level).length
  const levels = (type: MockQuestion['type']) => ({
    easy: count(type, 'easy'),
    medium: count(type, 'medium'),
    hard: count(type, 'hard'),
  })
  return { mcq: levels('mcq'), essay: levels('essay') }
}

function fixture(data: MockData, id: string): MockQuestion {
  const question = data.questionById.get(id)
  if (!question) throw new Error(`Dữ liệu demo tham chiếu câu không có trong kho mẫu: ${id}`)
  return question
}

const questionRowId = (examId: string, position: number) => `${examId}-cau-${position + 1}`

/** Chạy kiểm tra chéo giả lập (F06): mã câu mẫu → đáp án "AI giải ra" khi lệch với đáp án gốc. */
async function crossCheck(ctx: Context, grade: DemoStudent['grade'], fixtures: MockQuestion[]) {
  const { output } = await ctx.ai.solveIndependently({
    gradeOfContent: grade,
    questions: fixtures.map(({ id, type, text, choices }) => ({
      id,
      sourceId: id,
      type,
      text,
      ...(choices ? { choices } : {}),
    })),
  })
  const mismatches = new Map<string, string>()
  for (const { questionId, answer } of output.answers) {
    const question = fixture(ctx.data, questionId)
    if (!answersMatch(answer, question.answer, question.type === 'mcq')) {
      mismatches.set(questionId, answer)
    }
  }
  return mismatches
}

async function questionRows(
  ctx: Context,
  student: DemoStudent,
  exam: DemoExam,
  fixtures: MockQuestion[],
): Promise<QuestionRow[]> {
  const mismatches = exam.verified ? await crossCheck(ctx, student.grade, fixtures) : undefined
  return fixtures.map((question, position) => ({
    id: questionRowId(exam.id, position),
    examId: exam.id,
    position,
    type: question.type,
    level: question.level,
    skillId: question.skillId,
    target: question.target,
    text: question.text,
    choices: question.choices ?? null,
    answer: question.answer,
    solution: question.solution,
    distractors: question.distractors ?? null,
    figureSvg: question.figureId ? (ctx.data.figureById.get(question.figureId)?.svg ?? null) : null,
    verifyStatus: mismatches ? (mismatches.has(question.id) ? 'mismatch' : 'match') : 'none',
    verifyAiAnswer: mismatches?.get(question.id) ?? null,
    sourceQuestionId: question.id,
  }))
}

function resultRows(
  exam: DemoExam,
  grading: DemoGrading,
  gradingId: string,
  fixtures: MockQuestion[],
): ResultRow[] {
  return fixtures.map((question, position) => {
    const result = grading.results[question.id]
    if (!result) throw new Error(`Đề demo ${exam.id} thiếu kết quả câu ${question.id}.`)
    const chosen =
      question.type === 'mcq' && result.status === 'correct'
        ? (question.answer as ChoiceLetter)
        : result.chosen
    const trap = result.status === 'wrong' && chosen ? question.distractors?.[chosen] : undefined
    const trapError = trap && ERROR_ID_PATTERN.test(trap) ? trap : undefined
    return {
      id: `${gradingId}-cau-${position + 1}`,
      gradingId,
      questionId: questionRowId(exam.id, position),
      status: result.status,
      note: result.note ?? null,
      chosenOption: chosen ?? null,
      errorId: result.error ?? trapError ?? null,
    }
  })
}

async function analysisRow(
  ctx: Context,
  student: DemoStudent,
  exam: DemoExam,
  grading: DemoGrading,
  questions: QuestionRow[],
  results: ResultRow[],
): Promise<AnalysisRow> {
  const input = AnalyzeInputSchema.parse({
    student: { displayName: student.name, grade: student.grade, notes: student.notes },
    examTitle: exam.title,
    kind: exam.kind,
    topicIds: exam.topicIds,
    fit: grading.fit,
    durationSec: grading.durationSec,
    results: questions.map((question, position) => {
      const result = results[position]
      return {
        questionId: question.id,
        position,
        type: question.type,
        level: question.level,
        skillId: question.skillId,
        status: result?.status,
        note: result?.note ?? undefined,
        text: question.text,
        answer: question.answer,
        chosenOption: result?.chosenOption ?? undefined,
        errorLabel: result?.errorId ? getError(result.errorId)?.label : undefined,
      }
    }),
  })
  const { output } = await ctx.ai.analyzeResults(input)
  return {
    id: `${exam.id}-phan-tich`,
    examId: exam.id,
    ...output,
    provider: 'mock',
    createdAt: vietnamTime(ctx.now, grading.daysAgo, GRADED_HOUR),
  }
}

/** Dựng một đề (câu hỏi, kết quả chấm, phân tích); `history` là các đề đã chấm trước đó của em. */
async function examRecords(
  ctx: Context,
  student: DemoStudent,
  exam: DemoExam,
  history: readonly GradedExam[],
): Promise<{ records: Partial<DemoRecords>; graded: GradedExam | undefined }> {
  const fixtures = exam.questions.map((id) => fixture(ctx.data, id))
  const questions = await questionRows(ctx, student, exam, fixtures)
  const createdAt = vietnamTime(ctx.now, exam.daysAgo, EXAM_HOUR)
  const base: Partial<DemoRecords> = {
    exams: [
      {
        id: exam.id,
        tutorId: ctx.tutorId,
        studentId: student.id,
        kind: exam.kind,
        title: exam.title,
        gradeOfContent: student.grade,
        topicIds: exam.topicIds,
        skillIds: [],
        mix: mixOf(fixtures),
        focusText: exam.focusText ?? null,
        attachments: [],
        rationale: exam.rationale,
        suggestionReasons: suggestMix({ kind: exam.kind, gradedExams: history }).reasons,
        provider: 'mock',
        model: ctx.ai.model,
        createdAt,
      },
    ],
    questions,
    verifications: exam.verified
      ? [
          {
            id: `${exam.id}-kiem-tra`,
            examId: exam.id,
            signature: examSignature(fixtures),
            createdAt,
          },
        ]
      : [],
  }
  const { grading } = exam
  if (!grading) return { records: base, graded: undefined }

  const gradingId = `${exam.id}-cham`
  const gradedAt = vietnamTime(ctx.now, grading.daysAgo, GRADED_HOUR)
  const results = resultRows(exam, grading, gradingId, fixtures)
  const analysis = await analysisRow(ctx, student, exam, grading, questions, results)
  return {
    records: {
      ...base,
      gradings: [
        {
          id: gradingId,
          examId: exam.id,
          fit: grading.fit,
          durationSec: grading.durationSec,
          gradedAt,
          source: 'manual',
        },
      ],
      questionResults: results,
      analyses: [analysis],
    },
    graded: {
      exam: { id: exam.id, title: exam.title, topicIds: exam.topicIds, questions },
      grading: {
        gradedAt,
        fit: grading.fit,
        results: results.map(({ questionId, status }) => ({ questionId, status })),
      },
      analysis,
    },
  }
}

async function reportRecords(
  ctx: Context,
  student: DemoStudent,
  graded: readonly GradedExam[],
  analyses: readonly AnalysisRow[],
): Promise<DemoRecords['reports']> {
  const { report } = student
  if (!report) return []
  const end = vietnamTime(ctx.now, report.daysAgo, REPORT_HOUR)
  const start = end - report.periodDays * DAY_MS
  const mapOf = (include: (gradedAt: number) => boolean) =>
    computeSkillMap(
      attemptsFromGradedExams(graded.filter(({ grading }) => include(grading.gradedAt))),
    )
  const summary = buildReportSummary({
    student,
    exams: graded.map(({ exam }) => ({ ...exam, studentId: student.id })),
    gradings: graded.map(({ exam, grading }) => ({ ...grading, examId: exam.id })),
    skillMapBefore: mapOf((gradedAt) => gradedAt < start),
    skillMapAfter: mapOf((gradedAt) => gradedAt <= end),
    period: { start, end },
    analyses,
  })
  const { output } = await ctx.ai.writeParentMessage({
    summary,
    addressTerm: report.addressTerm,
    length: report.length,
  })
  return [
    {
      id: report.id,
      tutorId: ctx.tutorId,
      studentId: student.id,
      periodStart: start,
      periodEnd: end,
      summary,
      message: output.message,
      shareToken: report.shareToken,
      revokedAt: null,
      createdAt: end,
    },
  ]
}

const emptyRecords = (): DemoRecords => ({
  students: [],
  exams: [],
  questions: [],
  gradings: [],
  questionResults: [],
  analyses: [],
  verifications: [],
  reports: [],
})

function merge(a: DemoRecords, b: Partial<DemoRecords>): DemoRecords {
  return {
    students: [...a.students, ...(b.students ?? [])],
    exams: [...a.exams, ...(b.exams ?? [])],
    questions: [...a.questions, ...(b.questions ?? [])],
    gradings: [...a.gradings, ...(b.gradings ?? [])],
    questionResults: [...a.questionResults, ...(b.questionResults ?? [])],
    analyses: [...a.analyses, ...(b.analyses ?? [])],
    verifications: [...a.verifications, ...(b.verifications ?? [])],
    reports: [...a.reports, ...(b.reports ?? [])],
  }
}

async function studentRecords(ctx: Context, student: DemoStudent): Promise<DemoRecords> {
  const createdAt = vietnamTime(ctx.now, student.createdDaysAgo, EXAM_HOUR)
  let records = merge(emptyRecords(), {
    students: [
      {
        id: student.id,
        tutorId: ctx.tutorId,
        name: student.name,
        grade: student.grade,
        notes: student.notes,
        avatarColor: `oklch(0.72 0.11 ${student.avatarHue})`,
        archivedAt: null,
        createdAt,
        updatedAt: createdAt,
      },
    ],
  })
  let history: GradedExam[] = []
  for (const exam of student.exams) {
    const built = await examRecords(ctx, student, exam, history)
    records = merge(records, built.records)
    if (built.graded) history = [...history, built.graded]
  }
  return merge(records, { reports: await reportRecords(ctx, student, history, records.analyses) })
}

/** Mọi bản ghi demo cho một gia sư. Mã bản ghi cố định nên đường dẫn trong app không đổi sau khi khôi phục. */
export async function buildDemoRecords(source: DemoSource): Promise<DemoRecords> {
  const data = source.data ?? loadMockData()
  const { tutorId, now } = source
  const ai = createMockProvider({ latencyMs: 0, data, now: () => now })
  let records = emptyRecords()
  for (const student of (source.seed ?? loadDemoSeed()).students) {
    records = merge(records, await studentRecords({ tutorId, now, data, ai }, student))
  }
  return records
}
