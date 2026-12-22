/** Lưu lại toàn bộ câu của một đề sau khi gia sư sửa (F05), đánh dấu kiểm tra chéo "đã cũ" (R3). */
import { randomUUID } from 'node:crypto'
import { mixOfQuestions, questionSignature } from '@dvs/core'
import { isValidSkillId } from '@dvs/curriculum'
import type { QuestionEdit } from '@dvs/shared'
import { and, eq, inArray } from 'drizzle-orm'
import { runBatch, type Statement } from '../db/batch'
import type { Db } from '../db/client'
import { exams, questions } from '../db/schema'
import { badRequest, conflict } from '../lib/errors'
import { loadGrading, loadQuestions, type QuestionRow } from './examStore'
import { findExam } from './ownership'

interface PlannedQuestion {
  previous: QuestionRow | undefined
  edit: QuestionEdit
  changed: boolean
}

const signatureOf = (question: Pick<QuestionRow, 'text' | 'choices' | 'answer'>) =>
  questionSignature({ ...question, choices: question.choices ?? undefined })

/** Ghép câu gửi lên với câu đang có. Mã lạ hoặc mã lặp được coi là câu mới, không bao giờ dùng lại mã đó. */
function plan(edits: readonly QuestionEdit[], current: readonly QuestionRow[]): PlannedQuestion[] {
  const available = new Map(current.map((row) => [row.id, row]))
  return edits.map((edit) => {
    const previous = edit.id ? available.get(edit.id) : undefined
    if (previous) available.delete(previous.id)
    const changed = !previous || signatureOf(previous) !== questionSignature(edit)
    return { previous, edit, changed }
  })
}

function verifyFields({ previous, changed }: PlannedQuestion) {
  if (!previous) return { verifyStatus: 'none' as const, verifyAiAnswer: null }
  const { verifyStatus, verifyAiAnswer } = previous
  const outdated = changed && verifyStatus !== 'none'
  return { verifyStatus: outdated ? ('stale' as const) : verifyStatus, verifyAiAnswer }
}

function toStatement(db: Db, examId: string, planned: PlannedQuestion, position: number) {
  const { previous, edit } = planned
  const values = {
    position,
    type: edit.type,
    level: edit.level,
    skillId: edit.skillId,
    target: edit.target,
    text: edit.text,
    choices: edit.choices ?? null,
    answer: edit.answer,
    solution: edit.solution,
    distractors: edit.distractors ?? null,
    figureSvg: edit.figureSvg === null ? null : (previous?.figureSvg ?? null),
    ...verifyFields(planned),
  }
  return previous
    ? db
        .update(questions)
        .set(values)
        .where(and(eq(questions.id, previous.id), eq(questions.examId, examId)))
    : db.insert(questions).values({ id: randomUUID(), examId, ...values })
}

/**
 * Thay toàn bộ câu của đề. Trả `regradeNeeded` khi đề đã chấm mà nội dung câu vừa đổi: kết quả cũ
 * được giữ nguyên, gia sư cần mở lại màn hình chấm để xác nhận.
 */
export async function replaceQuestions(
  db: Db,
  tutorId: string,
  examId: string,
  edits: readonly QuestionEdit[],
): Promise<{ regradeNeeded: boolean }> {
  const exam = await findExam(db, tutorId, examId)
  const issues = edits.flatMap((edit, index) =>
    isValidSkillId(edit.skillId)
      ? []
      : [{ path: `questions.${index}.skillId`, message: 'Kỹ năng không có trong chương trình.' }],
  )
  if (issues.length > 0) throw badRequest('Có câu gắn kỹ năng không hợp lệ.', issues)

  const [current, grading] = await Promise.all([
    loadQuestions(db, exam.id),
    loadGrading(db, exam.id),
  ])
  const planned = plan(edits, current)
  const keptIds = new Set(planned.flatMap(({ previous }) => (previous ? [previous.id] : [])))
  const removed = current.filter((row) => !keptIds.has(row.id)).map((row) => row.id)
  const added = planned.some(({ previous }) => !previous)
  if (grading && (added || removed.length > 0)) {
    throw conflict(
      'exam_graded',
      'Đề đã chấm nên không thêm hoặc xóa câu được. Bạn vẫn sửa được nội dung từng câu.',
    )
  }
  const statements: Statement[] = [
    ...(removed.length > 0 ? [db.delete(questions).where(inArray(questions.id, removed))] : []),
    ...planned.map((item, position) => toStatement(db, exam.id, item, position)),
    db
      .update(exams)
      .set({ mix: mixOfQuestions(edits) })
      .where(eq(exams.id, exam.id)),
  ]
  await runBatch(db, statements)
  return { regradeNeeded: grading !== null && planned.some(({ changed }) => changed) }
}
