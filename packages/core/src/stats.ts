import type { QuestionRef, ResultRef } from './types'

/** Thống kê một lần chấm. `accuracy` là tỉ lệ trong [0, 1]. */
export interface ExamStats {
  total: number
  correct: number
  wrong: number
  skipped: number
  accuracy: number
}

/**
 * Thống kê kết quả chấm của một đề.
 * `total` là số câu của đề; câu chưa có kết quả được tính là bỏ trống để luôn có
 * `total = correct + wrong + skipped` (R2 không cho lưu thiếu, đây chỉ là lớp phòng thủ).
 * Kết quả của câu không thuộc đề bị bỏ qua.
 */
export function examStats(
  exam: { questions: readonly Pick<QuestionRef, 'id'>[] },
  grading: { results: readonly ResultRef[] },
): ExamStats {
  const statusByQuestion = new Map(grading.results.map((r) => [r.questionId, r.status]))
  let correct = 0
  let wrong = 0
  for (const question of exam.questions) {
    const status = statusByQuestion.get(question.id)
    if (status === 'correct') correct += 1
    else if (status === 'wrong') wrong += 1
  }
  const total = exam.questions.length
  return {
    total,
    correct,
    wrong,
    skipped: total - correct - wrong,
    accuracy: total === 0 ? 0 : correct / total,
  }
}
