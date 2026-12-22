/** Bộ lọc ngân hàng câu hỏi (F11): trạng thái trên màn hình và tham số gửi máy chủ. */
import { type Grade, type Level, type QuestionType, TOPIC_ID_PATTERN } from '@dvs/shared'
import type { BankFilter } from '@/lib/queries'

export interface BankFilters {
  query: string
  grade: Grade | null
  level: Level | null
  type: QuestionType | null
  /** Mã kỹ năng, hoặc mã chủ đề khi chọn "Cả chủ đề"; trống là mọi kỹ năng. */
  scope: string
}

export const NO_FILTERS: BankFilters = {
  query: '',
  grade: null,
  level: null,
  type: null,
  scope: '',
}

/** "g9.can-thuc.rut-gon" → 9 */
export const gradeOfScope = (scope: string): number => Number(scope.slice(1, 2))

/** Đổi lớp thì bỏ kỹ năng thuộc lớp khác. */
export const withGradeFilter = (filters: BankFilters, grade: Grade | null): BankFilters => ({
  ...filters,
  grade,
  scope: grade !== null && gradeOfScope(filters.scope) !== grade ? '' : filters.scope,
})

export function toBankFilter({ query, grade, level, type, scope }: BankFilters): BankFilter {
  const q = query.trim()
  return {
    ...(q ? { q } : {}),
    ...(grade === null ? {} : { grade: String(grade) }),
    ...(level ? { level } : {}),
    ...(type ? { type } : {}),
    ...(scope === '' ? {} : TOPIC_ID_PATTERN.test(scope) ? { topicId: scope } : { skillId: scope }),
  }
}
