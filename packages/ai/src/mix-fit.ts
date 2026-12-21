/**
 * Khớp danh sách câu AI trả về với cơ cấu yêu cầu (F03): giữ đủ số câu từng loại × mức theo thứ tự
 * AI viết, cắt câu thừa, tính phần còn thiếu để xin bổ sung. Xếp trắc nghiệm trước, mỗi phần dễ → khó.
 */
import type { GeneratedQuestion, Level, Mix, QuestionType } from '@dvs/shared'

const TYPES: readonly QuestionType[] = ['mcq', 'essay']
const LEVELS: readonly Level[] = ['easy', 'medium', 'hard']

export interface MixFit {
  /** Câu được giữ, đã xếp theo thứ tự hiển thị. */
  kept: GeneratedQuestion[]
  /** Số câu thừa bị bỏ. */
  trimmed: number
  /** Số câu còn thiếu theo loại × mức. */
  missing: Mix
}

export function emptyMix(): Mix {
  return { mcq: { easy: 0, medium: 0, hard: 0 }, essay: { easy: 0, medium: 0, hard: 0 } }
}

/** Thứ tự hiển thị: trắc nghiệm trước tự luận, trong mỗi phần dễ → khó; giữ thứ tự gốc khi bằng nhau. */
export function orderQuestions<T extends Pick<GeneratedQuestion, 'type' | 'level'>>(
  questions: readonly T[],
): T[] {
  const rank = (question: T) => TYPES.indexOf(question.type) * 10 + LEVELS.indexOf(question.level)
  return questions
    .map((question, index) => ({ question, index }))
    .sort((a, b) => rank(a.question) - rank(b.question) || a.index - b.index)
    .map(({ question }) => question)
}

export function fitToMix(questions: readonly GeneratedQuestion[], mix: Mix): MixFit {
  const kept: GeneratedQuestion[] = []
  let trimmed = 0
  const used = emptyMix()
  for (const question of questions) {
    if (used[question.type][question.level] < mix[question.type][question.level]) {
      used[question.type][question.level] += 1
      kept.push(question)
    } else {
      trimmed += 1
    }
  }
  const missing = emptyMix()
  for (const type of TYPES) {
    for (const level of LEVELS) missing[type][level] = mix[type][level] - used[type][level]
  }
  return { kept: orderQuestions(kept), trimmed, missing }
}
