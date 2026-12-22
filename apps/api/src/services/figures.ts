/** Hình minh họa: hình có sẵn của câu mẫu và hình AI vẽ (P2). Mọi SVG đều được làm sạch trước khi lưu. */
import { AiError } from '@dvs/ai'
import { loadMockData } from '@dvs/mock-data'
import { and, eq } from 'drizzle-orm'
import type { Db } from '../db/client'
import { questions } from '../db/schema'
import { notFound } from '../lib/errors'
import { sanitizeSvg } from '../lib/svgSanitize'
import type { AiCalls } from './aiCalls'
import { findExam } from './ownership'

/** Hình của một câu trong kho mẫu; `null` nếu câu không có hình (hoặc không phải câu mẫu). */
export function sampleFigure(questionId: string | undefined): string | null {
  if (!questionId) return null
  const data = loadMockData()
  const figureId = data.questionById.get(questionId)?.figureId
  const figure = figureId ? data.figureById.get(figureId) : undefined
  return figure ? (sanitizeSvg(figure.svg, figure.alt) ?? null) : null
}

export async function drawQuestionFigure(
  { db, aiCalls }: { db: Db; aiCalls: AiCalls },
  tutorId: string,
  target: { examId: string; questionId: string; hint?: string | undefined },
): Promise<string> {
  const exam = await findExam(db, tutorId, target.examId)
  const ofExam = and(eq(questions.id, target.questionId), eq(questions.examId, exam.id))
  const [question] = await db.select().from(questions).where(ofExam).limit(1)
  if (!question) throw notFound('Không tìm thấy câu hỏi này trong đề.')

  const { output } = await aiCalls.run(tutorId, 'figure', async (provider) => {
    if (!provider.drawFigure) {
      throw new AiError('unknown', { message: 'Chế độ AI hiện tại chưa vẽ được hình.' })
    }
    return provider.drawFigure({
      questionText: question.text,
      gradeOfContent: exam.gradeOfContent,
      hint: target.hint,
    })
  })
  const figureSvg = sanitizeSvg(output.svg, output.alt)
  if (!figureSvg) {
    throw new AiError('invalid_output', { detail: 'SVG không còn hợp lệ sau khi làm sạch.' })
  }
  await db.update(questions).set({ figureSvg }).where(ofExam)
  return figureSvg
}
