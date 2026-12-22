/** Chấm nhanh (F07, R2, R4): kiểm tra đủ câu, tự tính đúng/sai câu trắc nghiệm, lưu rồi phân tích. */
import { randomUUID } from 'node:crypto'
import { isAiError } from '@dvs/ai'
import { getError } from '@dvs/curriculum'
import type {
  AiErrorCode,
  Analysis,
  GradingRequest,
  GradingRequestResult,
  QuestionResult,
} from '@dvs/shared'
import { eq } from 'drizzle-orm'
import { runBatch } from '../db/batch'
import type { Db } from '../db/client'
import { analyses, gradings, questionResults } from '../db/schema'
import { AppError, badRequest, type FieldIssue, logAiError } from '../lib/errors'
import type { AiCalls } from './aiCalls'
import { analyzeExam } from './analysis'
import { errorLabels } from './errorLibrary'
import { loadQuestions, type QuestionRow } from './examStore'
import { findExam } from './ownership'

/** Lỗi chuẩn gắn với phương án sai mà học sinh đã khoanh (nếu phương án có gắn mã lỗi). */
function suggestedError(
  question: QuestionRow,
  chosen: QuestionResult['chosenOption'],
): string | undefined {
  const distractor = chosen ? question.distractors?.[chosen] : undefined
  return distractor ? getError(distractor)?.id : undefined
}

/** Kết quả cuối cùng của một câu; `undefined` khi câu chưa được chấm. */
function resolveResult(
  question: QuestionRow,
  input: GradingRequestResult | undefined,
): QuestionResult | undefined {
  if (!input) return undefined
  const { chosenOption, note } = input
  const status = chosenOption
    ? chosenOption === question.answer
      ? 'correct'
      : 'wrong'
    : input.status
  if (!status) return undefined
  const errorId =
    status === 'correct' || input.errorId === null
      ? undefined
      : (input.errorId ?? suggestedError(question, chosenOption))
  return { questionId: question.id, status, note, chosenOption, errorId }
}

function assertKnown(
  rows: readonly QuestionRow[],
  input: GradingRequest,
  labelOf: (id: string) => string | undefined,
): void {
  const byId = new Map(rows.map((row) => [row.id, row]))
  const seen = new Set<string>()
  const issues = input.results.flatMap((result, index): FieldIssue[] => {
    const path = `results.${index}`
    const question = byId.get(result.questionId)
    if (!question) return [{ path: `${path}.questionId`, message: 'Câu này không thuộc đề.' }]
    if (seen.has(question.id)) {
      return [{ path: `${path}.questionId`, message: 'Mỗi câu chỉ được chấm một lần.' }]
    }
    seen.add(question.id)
    if (result.chosenOption && question.type !== 'mcq') {
      return [{ path: `${path}.chosenOption`, message: 'Câu tự luận không có phương án.' }]
    }
    if (result.errorId && !labelOf(result.errorId)) {
      return [{ path: `${path}.errorId`, message: 'Lỗi này không có trong kho lỗi.' }]
    }
    return []
  })
  if (issues.length > 0) throw badRequest('Kết quả chấm chưa hợp lệ. Kiểm tra lại.', issues)
}

/** R2: mọi câu phải có trạng thái. */
function resolveAll(rows: readonly QuestionRow[], input: GradingRequest): QuestionResult[] {
  const inputById = new Map(input.results.map((result) => [result.questionId, result]))
  const resolved = rows.map((row) => resolveResult(row, inputById.get(row.id)))
  const missing = resolved.flatMap((result, index) => (result ? [] : [index + 1]))
  if (missing.length > 0) {
    throw new AppError(
      400,
      'grading_incomplete',
      `Còn câu chưa chấm: ${missing.join(', ')}. Chọn Đúng, Sai hoặc Bỏ trống cho mọi câu.`,
    )
  }
  return resolved.filter((result) => result !== undefined)
}

export interface GradingOutcome {
  results: QuestionResult[]
  analysis: Analysis | null
  /** Đã lưu kết quả chấm nhưng AI phân tích lỗi: giao diện mời bấm "Phân tích lại". */
  analysisError: { code: AiErrorCode; message: string } | null
}

/** Lưu kết quả chấm; bản phân tích cũ bị xóa vì không còn đúng (R4). Chấm lại giữ ngày chấm đầu tiên. */
export async function saveGrading(
  deps: { db: Db; aiCalls: AiCalls },
  tutorId: string,
  examId: string,
  input: GradingRequest,
): Promise<GradingOutcome> {
  const { db } = deps
  const exam = await findExam(db, tutorId, examId)
  const [rows, labelOf, [existing]] = await Promise.all([
    loadQuestions(db, exam.id),
    errorLabels(db, tutorId),
    db.select().from(gradings).where(eq(gradings.examId, exam.id)).limit(1),
  ])
  assertKnown(rows, input, labelOf)
  const results = resolveAll(rows, input)

  const { fit, durationSec, source } = input
  // Mã suy ra từ đề để hai lần chấm đầu tiên cùng lúc vẫn ghi vào một dòng.
  const gradingId = existing?.id ?? exam.id
  await runBatch(db, [
    db
      .insert(gradings)
      .values({ id: gradingId, examId: exam.id, fit, durationSec, source, gradedAt: Date.now() })
      .onConflictDoUpdate({ target: gradings.examId, set: { fit, durationSec, source } }),
    db.delete(questionResults).where(eq(questionResults.gradingId, gradingId)),
    db.insert(questionResults).values(
      results.map((result) => ({
        id: randomUUID(),
        gradingId,
        questionId: result.questionId,
        status: result.status,
        note: result.note ?? null,
        chosenOption: result.chosenOption ?? null,
        errorId: result.errorId ?? null,
      })),
    ),
    db.delete(analyses).where(eq(analyses.examId, exam.id)),
  ])

  try {
    return { results, analysis: await analyzeExam(deps, tutorId, exam.id), analysisError: null }
  } catch (error) {
    // AI hỏng hoặc hết lượt không được làm mất kết quả chấm vừa lưu.
    if (!isAiError(error)) throw error
    logAiError(error)
    return { results, analysis: null, analysisError: { code: error.code, message: error.message } }
  }
}
