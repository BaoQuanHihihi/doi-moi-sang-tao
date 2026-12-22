/** Kiểm tra chéo đáp án (F06): AI giải độc lập, so khớp bằng quy tắc của @dvs/core. */
import { randomUUID } from 'node:crypto'
import { answersMatch, examSignature } from '@dvs/core'
import type { Question, VerifyStatus } from '@dvs/shared'
import { and, eq, isNull } from 'drizzle-orm'
import { runBatch } from '../db/batch'
import type { Db } from '../db/client'
import { questions, verifications } from '../db/schema'
import type { AiCalls } from './aiCalls'
import { loadQuestions, loadVerification, toQuestion } from './examStore'
import { findExam } from './ownership'

export interface VerifyItem {
  questionId: string
  status: VerifyStatus
  /** Đáp án AI tìm được, chỉ có khi lệch. */
  aiAnswer: string | null
  /** Vài bước giải của AI để gia sư đối chiếu (không lưu lại). */
  work: string | null
}

export interface VerifyResult {
  /** `true` khi đề chưa đổi từ lần kiểm tra trước nên không gọi AI. */
  skipped: boolean
  items: VerifyItem[]
}

const isChecked = ({ verifyStatus }: Question) =>
  verifyStatus === 'match' || verifyStatus === 'mismatch'

export async function verifyExam(
  { db, aiCalls }: { db: Db; aiCalls: AiCalls },
  tutorId: string,
  examId: string,
): Promise<VerifyResult> {
  const exam = await findExam(db, tutorId, examId)
  const rows = await loadQuestions(db, exam.id)
  const list = rows.map(toQuestion)
  const signature = examSignature(list)
  const last = await loadVerification(db, exam.id)
  if (last?.signature === signature && list.every(isChecked)) {
    const items = list.map((question) => ({
      questionId: question.id,
      status: question.verifyStatus,
      aiAnswer: question.verifyAiAnswer ?? null,
      work: null,
    }))
    return { skipped: true, items }
  }

  const { output } = await aiCalls.run(tutorId, 'verify', (provider) =>
    provider.solveIndependently({
      gradeOfContent: exam.gradeOfContent,
      questions: rows.map((row) => ({
        id: row.id,
        sourceId: row.sourceQuestionId ?? undefined,
        type: row.type,
        text: row.text,
        choices: row.choices ?? undefined,
      })),
    }),
  )
  const solved = new Map(output.answers.map((answer) => [answer.questionId, answer]))
  const items = list.map((question): VerifyItem => {
    const ai = solved.get(question.id)
    // AI bỏ sót câu nào thì câu đó vẫn là "chưa kiểm tra", lần sau bấm lại sẽ gọi AI tiếp.
    if (!ai) return { questionId: question.id, status: 'none', aiAnswer: null, work: null }
    const matched = answersMatch(ai.answer, question.answer, question.type === 'mcq')
    return {
      questionId: question.id,
      status: matched ? 'match' : 'mismatch',
      aiAnswer: matched ? null : ai.answer,
      work: ai.work ?? null,
    }
  })
  const itemById = new Map(items.map((item) => [item.questionId, item]))
  await runBatch(db, [
    ...rows.map((row) => {
      const item = itemById.get(row.id)
      return db
        .update(questions)
        .set({ verifyStatus: item?.status ?? 'none', verifyAiAnswer: item?.aiAnswer ?? null })
        .where(
          // Câu bị sửa trong lúc AI đang giải thì không nhận kết quả của nội dung cũ.
          and(
            eq(questions.id, row.id),
            eq(questions.text, row.text),
            eq(questions.answer, row.answer),
            eq(questions.type, row.type),
            row.choices ? eq(questions.choices, row.choices) : isNull(questions.choices),
          ),
        )
    }),
    db.delete(verifications).where(eq(verifications.examId, exam.id)),
    db
      .insert(verifications)
      .values({ id: randomUUID(), examId: exam.id, signature, createdAt: Date.now() }),
  ])
  return { skipped: false, items }
}
