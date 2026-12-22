/** Sắp kết quả chấm để xem lại (F08): logic thuần. */
import type { ExamDetail, Question, QuestionResult } from '@dvs/shared'

export interface ReviewItem {
  /** Số thứ tự trong đề, từ 1. */
  number: number
  question: Question
  result: QuestionResult
  /** Nhận xét một câu của AI, nếu có. */
  remark: string | undefined
}

export interface Review {
  correct: number
  total: number
  /** Câu sai, bỏ trống. */
  missed: readonly ReviewItem[]
  /** Câu làm đúng. */
  passed: readonly ReviewItem[]
}

/** Ghép câu, kết quả, nhận xét; `null` khi đề chưa chấm. */
export function reviewOf({ exam, grading, analysis }: ExamDetail): Review | null {
  if (!grading) return null
  const results = new Map(grading.results.map((result) => [result.questionId, result]))
  const items = exam.questions.flatMap((question, index): ReviewItem[] => {
    const result = results.get(question.id)
    if (!result) return []
    return [{ number: index + 1, question, result, remark: analysis?.items[question.id] }]
  })
  const passed = items.filter((item) => item.result.status === 'correct')
  return {
    correct: passed.length,
    total: items.length,
    missed: items.filter((item) => item.result.status !== 'correct'),
    passed,
  }
}

/** Kỹ năng của các câu chưa đúng, để mở sẵn khi soạn đề kế tiếp; đúng hết thì không có. */
export function nextSkillsParam(review: Review): string | undefined {
  const skillIds = new Set(review.missed.map((item) => item.question.skillId))
  return skillIds.size > 0 ? [...skillIds].join(',') : undefined
}
