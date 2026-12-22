/** Soạn đề bằng AI (F03): dựng yêu cầu từ hồ sơ và lịch sử của em, rồi lưu đề nhận được. */
import { randomUUID } from 'node:crypto'
import { AiError, type GenerateExamRequest, type GenerateExamResult, throwIfAborted } from '@dvs/ai'
import { callName, historyDigest, mixOfQuestions, suggestMix } from '@dvs/core'
import { getSkill, getTopic } from '@dvs/curriculum'
import {
  EXAM_MIN_QUESTIONS,
  type GeneratedQuestion,
  type GenerateExamRequestBody,
  RECENT_QUESTIONS_MAX,
} from '@dvs/shared'
import { and, asc, desc, eq } from 'drizzle-orm'
import { runBatch } from '../db/batch'
import type { Db } from '../db/client'
import { exams, questions } from '../db/schema'
import { badRequest, type FieldIssue } from '../lib/errors'
import type { AiCalls } from './aiCalls'
import { errorLabels, loadCustomErrors } from './errorLibrary'
import { type GradedRecord, loadGradedRecords } from './examStore'
import { sampleFigure } from './figures'
import { findStudent } from './ownership'
import { skillMapOf } from './students'
import { loadAttachments } from './uploads'

/** Giới hạn của `GenerateExamInputSchema`. */
const REASON_MAX = 300
const REASONS_MAX = 10
const GAP_SKILLS_MAX = 100
const CUSTOM_ERRORS_MAX = 50

export interface PreparedExam {
  tutorId: string
  request: GenerateExamRequestBody
  input: GenerateExamRequest
  suggestionReasons: string[]
  attachmentNames: string[]
}

function topicOfSkill(skillId: string): string | undefined {
  return getSkill(skillId)?.topicId
}

/** Chủ đề phải thuộc đúng lớp của nội dung, kỹ năng phải thuộc các chủ đề đã chọn. */
function assertScope({ gradeOfContent, topicIds, skillIds }: GenerateExamRequestBody): void {
  const topicIssues = topicIds.flatMap((id, index): FieldIssue[] =>
    getTopic(id)?.grade === gradeOfContent
      ? []
      : [{ path: `topicIds.${index}`, message: `Chủ đề không có trong lớp ${gradeOfContent}.` }],
  )
  const skillIssues = skillIds.flatMap((id, index): FieldIssue[] =>
    topicIds.includes(topicOfSkill(id) ?? '')
      ? []
      : [{ path: `skillIds.${index}`, message: 'Kỹ năng không thuộc chủ đề đã chọn.' }],
  )
  const issues = [...topicIssues, ...skillIssues]
  if (issues.length > 0) {
    throw badRequest('Nội dung đã chọn không khớp với chương trình. Chọn lại chủ đề.', issues)
  }
}

/** 30 câu gần nhất cùng chủ đề đã giao cho em, mới nhất trước; đề chỉ có "Nội dung khác" thì lấy mọi câu. */
async function recentQuestions(db: Db, tutorId: string, request: GenerateExamRequestBody) {
  const rows = await db
    .select({
      text: questions.text,
      skillId: questions.skillId,
      sourceId: questions.sourceQuestionId,
    })
    .from(questions)
    .innerJoin(exams, eq(questions.examId, exams.id))
    .where(and(eq(exams.tutorId, tutorId), eq(exams.studentId, request.studentId)))
    .orderBy(desc(exams.createdAt), asc(questions.position))
  const topicIds = new Set(request.topicIds)
  return rows
    .filter((row) => topicIds.size === 0 || topicIds.has(topicOfSkill(row.skillId) ?? ''))
    .slice(0, RECENT_QUESTIONS_MAX)
    .map(({ text, sourceId }) => ({ text, ...(sourceId ? { sourceId } : {}) }))
}

/** Câu chỉ được gắn lỗi (không gõ ghi chú) vẫn có nội dung trong tóm tắt lịch sử, kể cả lỗi riêng. */
function withErrorNotes(
  records: readonly GradedRecord[],
  labelOf: (id: string) => string | undefined,
): GradedRecord[] {
  return records.map((record) => ({
    ...record,
    grading: {
      ...record.grading,
      results: record.grading.results.map((result) => {
        const note = result.note ?? (result.errorId ? labelOf(result.errorId) : undefined)
        return note ? { ...result, note } : result
      }),
    },
  }))
}

/** Kiểm tra yêu cầu và gom ngữ cảnh. Ném AppError trước khi mở luồng SSE nếu yêu cầu sai. */
export async function prepareExam(
  { db, uploadsDir }: { db: Db; uploadsDir: string },
  tutorId: string,
  request: GenerateExamRequestBody,
): Promise<PreparedExam> {
  assertScope(request)
  const student = await findStudent(db, tutorId, request.studentId)
  const [records, recent, customErrors, labelOf, attachments] = await Promise.all([
    loadGradedRecords(db, tutorId, [student.id]),
    recentQuestions(db, tutorId, request),
    loadCustomErrors(db, tutorId),
    errorLabels(db, tutorId),
    loadAttachments(uploadsDir, tutorId, request.fileIds),
  ])
  const suggestion = suggestMix({ kind: request.kind, gradedExams: records })
  const digest = historyDigest(withErrorNotes(records, labelOf))
  const inScope = (skillId: string) =>
    request.topicIds.length === 0 || request.topicIds.includes(topicOfSkill(skillId) ?? '')
  const gaps = [...skillMapOf(records)].flatMap(([id, state]) =>
    state.status === 'gap' && inScope(id) ? [id] : [],
  )
  return {
    tutorId,
    request,
    suggestionReasons: suggestion.reasons,
    attachmentNames: attachments.map((file) => file.name),
    input: {
      studentId: student.id,
      student: {
        displayName: callName(student.name),
        grade: student.grade,
        notes: student.notes,
      },
      kind: request.kind,
      gradeOfContent: request.gradeOfContent,
      topicIds: request.topicIds,
      customTopic: request.customTopic,
      skillIds: request.skillIds,
      gapSkillIds: gaps.slice(0, GAP_SKILLS_MAX),
      mix: request.mix,
      suggestionShift: request.kind === 'practice' ? suggestion.shift : undefined,
      suggestionReasons: suggestion.reasons
        .slice(0, REASONS_MAX)
        .map((reason) => reason.slice(0, REASON_MAX)),
      focusText: request.focusText,
      requestText: request.requestText,
      historyDigest: digest || undefined,
      recentQuestions: recent,
      customErrors: customErrors
        .filter((error) => inScope(error.skillId))
        .slice(0, CUSTOM_ERRORS_MAX)
        .map(({ skillId, label, wrongExample }) => ({ skillId, label, wrongExample })),
      attachments,
    },
  }
}

function questionRow(examId: string, question: GeneratedQuestion, position: number) {
  return {
    id: randomUUID(),
    examId,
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
    figureSvg: sampleFigure(question.sourceId),
    sourceQuestionId: question.sourceId ?? null,
  }
}

async function saveGeneratedExam(
  db: Db,
  prepared: PreparedExam,
  { output, usage }: GenerateExamResult,
): Promise<string> {
  const { request, tutorId } = prepared
  const examId = randomUUID()
  await runBatch(db, [
    db.insert(exams).values({
      id: examId,
      tutorId,
      studentId: request.studentId,
      kind: request.kind,
      title: output.title,
      gradeOfContent: request.gradeOfContent,
      topicIds: request.topicIds,
      customTopic: request.customTopic ?? null,
      skillIds: request.skillIds,
      mix: mixOfQuestions(output.questions),
      focusText: request.focusText ?? null,
      requestText: request.requestText ?? null,
      attachments: prepared.attachmentNames,
      rationale: output.rationale,
      suggestionReasons: prepared.suggestionReasons,
      provider: usage.provider,
      model: usage.model,
      deep: request.deep,
      createdAt: Date.now(),
    }),
    db
      .insert(questions)
      .values(output.questions.map((question, index) => questionRow(examId, question, index))),
  ])
  return examId
}

export interface GenerateHooks {
  signal: AbortSignal
  onProgress: (done: number, total: number) => void
  onQuestion: (index: number, question: GeneratedQuestion) => void
}

/** Gọi AI rồi lưu đề. Bị hủy giữa chừng thì không lưu gì. */
export async function generateExam(
  { db, aiCalls }: { db: Db; aiCalls: AiCalls },
  prepared: PreparedExam,
  { signal, onProgress, onQuestion }: GenerateHooks,
): Promise<{ examId: string; trimmed: number; missing: number }> {
  const { tutorId, request, input } = prepared
  const result = await aiCalls.run(tutorId, 'generate', (provider) =>
    provider.generateExam(input, { deep: request.deep, signal, onProgress }),
  )
  throwIfAborted(signal)
  const { questions: generated } = result.output
  if (generated.length < EXAM_MIN_QUESTIONS) {
    throw new AiError('invalid_output', {
      message: `Chỉ soạn được ${generated.length} câu, chưa đủ ${EXAM_MIN_QUESTIONS} câu cho một đề. Thử chọn thêm chủ đề.`,
    })
  }
  for (const [index, question] of generated.entries()) onQuestion(index, question)
  const examId = await saveGeneratedExam(db, prepared, result)
  return { examId, trimmed: result.trimmed, missing: result.missing }
}
