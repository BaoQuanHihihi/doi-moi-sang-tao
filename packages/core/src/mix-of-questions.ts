import type { Level, Mix, Question, QuestionType } from '@dvs/shared'

/** Cơ cấu thực tế của một danh sách câu: số câu theo loại × mức. */
export function mixOfQuestions(questions: readonly Pick<Question, 'type' | 'level'>[]): Mix {
  const count = (type: QuestionType, level: Level) =>
    questions.filter((question) => question.type === type && question.level === level).length
  const levels = (type: QuestionType) => ({
    easy: count(type, 'easy'),
    medium: count(type, 'medium'),
    hard: count(type, 'hard'),
  })
  return { mcq: levels('mcq'), essay: levels('essay') }
}
