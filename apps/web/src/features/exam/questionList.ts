/** Danh sách câu của một đề: chia phần, đổi thứ tự, thay câu (logic thuần). */
import type { ExamDetail, Question, QuestionEdit, QuestionType } from '@dvs/shared'
import { LETTERS } from './questionDraft'

export interface ExamSection {
  /** `null` khi hai loại câu nằm xen kẽ nên không chia phần. */
  type: QuestionType | null
  questions: readonly Question[]
}

/** Chia "Trắc nghiệm" và "Tự luận" khi mỗi loại đứng liền một khối; xen kẽ thì để một khối không tên. */
export function examSections(questions: readonly Question[]): ExamSection[] {
  const typeChanges = questions.filter(
    (question, index) => index > 0 && question.type !== questions[index - 1]?.type,
  ).length
  if (typeChanges > 1) return [{ type: null, questions }]
  const types = [...new Set(questions.map((question) => question.type))]
  return types.map((type) => ({
    type,
    questions: questions.filter((question) => question.type === type),
  }))
}

/** Dạng gửi lên máy chủ của một câu giữ nguyên. Không gửi hình vì máy chủ tự giữ hình đang có. */
export function toQuestionEdit(question: Question): QuestionEdit {
  const { id, type, level, skillId, target, text, choices, answer, solution, distractors } =
    question
  return {
    id,
    type,
    level,
    skillId,
    target,
    text,
    answer,
    solution,
    ...(choices ? { choices } : {}),
    ...(distractors ? { distractors } : {}),
  }
}

/** Danh sách sau khi lưu một câu: câu đã có thì thay tại chỗ, câu mới thì đứng cuối nhóm cùng loại. */
export function withQuestion(questions: readonly Question[], edit: QuestionEdit): QuestionEdit[] {
  const edits = questions.map(toQuestionEdit)
  if (edit.id !== undefined) return edits.map((item) => (item.id === edit.id ? edit : item))
  const lastSameType = questions.findLastIndex((question) => question.type === edit.type)
  // Đề chưa có loại này: trắc nghiệm đứng đầu đề, tự luận đứng cuối.
  const index = lastSameType >= 0 ? lastSameType + 1 : edit.type === 'mcq' ? 0 : edits.length
  return edits.toSpliced(index, 0, edit)
}

export const withoutQuestion = (questions: readonly Question[], id: string): QuestionEdit[] =>
  questions.filter((question) => question.id !== id).map(toQuestionEdit)

/** Xếp lại theo danh sách mã; `position` chạy lại từ 0. */
export function reorder(questions: readonly Question[], ids: readonly string[]): Question[] {
  const byId = new Map(questions.map((question) => [question.id, question]))
  return ids.flatMap((id, position) => {
    const question = byId.get(id)
    return question ? [{ ...question, position }] : []
  })
}

/** "B. $x=2$" với trắc nghiệm, đáp án cuối với tự luận. */
export function answerText({ type, answer, choices }: Question): string {
  return type === 'mcq'
    ? `${answer}. ${choices?.find((_, index) => LETTERS[index] === answer) ?? ''}`
    : answer
}

/** "g7.tam-giac-can.tinh-goc" → "g7.tam-giac-can" */
export const topicIdOf = (skillId: string): string => skillId.split('.').slice(0, 2).join('.')

/** Chủ đề hình học, nơi hình vẽ có ích (chương trình không ghi sẵn chủ đề nào là hình học). */
const GEOMETRY_TOPIC_IDS: ReadonlySet<string> = new Set([
  'g6.hinh-phang',
  'g6.doi-xung',
  'g6.hinh-hoc-co-ban',
  'g7.goc',
  'g7.duong-thang-song-song',
  'g7.tam-giac-bang-nhau',
  'g7.tam-giac-can',
  'g7.quan-he-tam-giac',
  'g7.hinh-khoi',
  'g8.tu-giac',
  'g8.dinh-ly-thales',
  'g8.tam-giac-dong-dang',
  'g8.pythagore',
  'g8.hinh-chop-deu',
  'g9.he-thuc-luong',
  'g9.cung-va-day',
  'g9.duong-tron',
  'g9.goc-voi-duong-tron',
  'g9.hinh-tru',
  'g9.hinh-non',
  'g9.hinh-cau',
])

export const isGeometry = (skillId: string): boolean => GEOMETRY_TOPIC_IDS.has(topicIdOf(skillId))

/**
 * Số thứ tự các câu trắc nghiệm mà đáp án đã đổi sau khi chấm: dấu đúng, sai đang lưu không còn khớp
 * với phương án em khoanh.
 */
export function outdatedNumbers({ exam, grading }: Pick<ExamDetail, 'exam' | 'grading'>): number[] {
  const results = new Map(grading?.results.map((result) => [result.questionId, result]))
  return exam.questions.flatMap(({ id, answer }, index) => {
    const result = results.get(id)
    if (!result?.chosenOption) return []
    const isRight = result.chosenOption === answer
    return isRight === (result.status === 'correct') ? [] : [index + 1]
  })
}
