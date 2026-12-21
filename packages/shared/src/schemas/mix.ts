import { z } from 'zod'
import { EXAM_MAX_QUESTIONS, EXAM_MIN_QUESTIONS } from '../constants'

const CountSchema = z.number().int().min(0).max(EXAM_MAX_QUESTIONS)

/** Số câu theo từng mức độ. */
export const LevelCountsSchema = z.object({
  easy: CountSchema,
  medium: CountSchema,
  hard: CountSchema,
})
export type LevelCounts = z.infer<typeof LevelCountsSchema>

/** Cơ cấu đề: số câu trắc nghiệm và tự luận theo 3 mức Dễ / Trung bình / Khó. */
export const MixSchema = z.object({
  mcq: LevelCountsSchema,
  essay: LevelCountsSchema,
})
export type Mix = z.infer<typeof MixSchema>

/** Tổng số câu của một cơ cấu. */
export function mixTotal(mix: Mix): number {
  const sum = (counts: LevelCounts) => counts.easy + counts.medium + counts.hard
  return sum(mix.mcq) + sum(mix.essay)
}

/** Cơ cấu của một đề cần soạn: tổng 3–20 câu (R1). */
export const ExamMixSchema = MixSchema.refine(
  (mix) => {
    const total = mixTotal(mix)
    return total >= EXAM_MIN_QUESTIONS && total <= EXAM_MAX_QUESTIONS
  },
  { message: `Một đề cần từ ${EXAM_MIN_QUESTIONS} đến ${EXAM_MAX_QUESTIONS} câu.` },
)
