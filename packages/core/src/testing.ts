/** Tiện ích dựng dữ liệu cho test (không export ra ngoài package). */
import type { Fit, Level, ResultStatus } from '@dvs/shared'
import type { GradedExam } from './types'

export const SKILL_A = 'g6.luy-thua.viet-luy-thua'
export const SKILL_B = 'g6.luy-thua.tinh-gia-tri'
export const ERROR_A = 'g6.luy-thua.err.dem-sai-thua-so'

export const DAY_MS = 24 * 60 * 60 * 1000
/** 18/12/2026 12:00 giờ Việt Nam. */
export const T0 = Date.UTC(2026, 11, 18, 5, 0, 0)

export interface CaseSpec {
  status: ResultStatus
  level?: Level
  skillId?: string
  note?: string
  errorId?: string
}

/** Dựng một đề đã chấm từ danh sách kết quả từng câu (câu i có id `${id}-q${i}`). */
export function gradedExam(options: {
  id?: string
  gradedAt?: number
  fit?: Fit | null
  cases: readonly (ResultStatus | CaseSpec)[]
  analysis?: GradedExam['analysis']
  topicIds?: string[]
  customTopic?: string
  title?: string
}): GradedExam {
  const id = options.id ?? 'e1'
  const specs = options.cases.map((c): CaseSpec => (typeof c === 'string' ? { status: c } : c))
  return {
    exam: {
      id,
      title: options.title ?? 'Đề luyện',
      topicIds: options.topicIds,
      customTopic: options.customTopic,
      questions: specs.map((s, i) => ({
        id: `${id}-q${i}`,
        level: s.level ?? 'easy',
        skillId: s.skillId ?? SKILL_A,
      })),
    },
    grading: {
      gradedAt: options.gradedAt ?? T0,
      fit: options.fit,
      results: specs.map((s, i) => ({
        questionId: `${id}-q${i}`,
        status: s.status,
        note: s.note,
        errorId: s.errorId,
      })),
    },
    analysis: options.analysis,
  }
}

/** `n` câu, trong đó `correct` câu đúng, còn lại sai. */
export function casesWith(correct: number, total: number): ResultStatus[] {
  return Array.from({ length: total }, (_, i) => (i < correct ? 'correct' : 'wrong'))
}
