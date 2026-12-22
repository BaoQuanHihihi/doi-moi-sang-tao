/** Nguyên nhân gợi ý cho một câu sai (F07): logic thuần. */
import { ERROR_ID_PATTERN, type Question } from '@dvs/shared'
import { type Cause, type QuestionGrade, trapOf } from './gradingDraft'

export interface ErrorEntry {
  id: string
  skillId: string
  label: string
}

const isErrorId = (value: string) => ERROR_ID_PATTERN.test(value)

/**
 * Nguyên nhân gắn với phương án em khoanh đứng đầu, rồi tới lỗi đang chọn, rồi các lỗi hay gặp của
 * kỹ năng. `errors` là kho lỗi của cả chủ đề.
 */
export function causesFor(
  question: Question,
  grade: QuestionGrade,
  errors: readonly ErrorEntry[],
): Cause[] {
  const byId = new Map(errors.map((error) => [error.id, error]))
  const trap = trapOf(question, grade.chosen)
  const fromTrap: Cause[] = !trap
    ? []
    : isErrorId(trap)
      ? [byId.get(trap)].filter((error) => error !== undefined)
      : [{ id: null, label: trap }]
  const picked = [grade.errorId ? byId.get(grade.errorId) : undefined].filter(
    (error) => error !== undefined,
  )
  const ofSkill = errors.filter((error) => error.skillId === question.skillId)
  const all = [...fromTrap, ...picked, ...ofSkill].map(({ id, label }): Cause => ({ id, label }))
  return all.filter(
    (cause, index) => all.findIndex((other) => other.label === cause.label) === index,
  )
}
