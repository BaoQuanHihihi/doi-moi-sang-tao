/** Đề xuất chấm từ ảnh (F14): điền vào bản chấm và theo dõi việc gia sư duyệt (logic thuần). */
import {
  PHOTO_CONFIDENCE_MIN,
  type PhotoGradeItem,
  type Question,
  RESULT_NOTE_MAX,
} from '@dvs/shared'
import {
  type CauseLabels,
  chooseOption,
  EMPTY_GRADE,
  type GradingDraft,
  gradeOf,
  type QuestionGrade,
  setStatus,
} from './gradingDraft'

export interface Suggestion {
  /** Độ tin cậy 0–1 của AI. */
  confidence: number
  wrongStep: string | null
  reason: string | null
  /** Kết quả AI đã điền, để biết gia sư có sửa không. */
  grade: QuestionGrade
  /** Gia sư đã sửa hoặc bấm "Đúng rồi". */
  isReviewed: boolean
}

/** Theo mã câu; câu không có ở đây là gia sư tự chấm. */
export type Suggestions = Readonly<Record<string, Suggestion>>

export const isUnsure = ({ confidence }: Suggestion): boolean => confidence < PHOTO_CONFIDENCE_MIN

/** Đọc không chắc và gia sư chưa xem lại. */
export const needsReview = (suggestion: Suggestion | undefined): boolean =>
  suggestion !== undefined && isUnsure(suggestion) && !suggestion.isReviewed

/** Kết quả một câu theo AI. Câu trắc nghiệm tính đúng sai từ phương án em khoanh, như khi chấm tay. */
function gradeFrom(question: Question, item: PhotoGradeItem, labels: CauseLabels): QuestionGrade {
  const { status, chosenOption, wrongStep, reason } = item
  const grade =
    question.type === 'mcq' && chosenOption
      ? chooseOption(question, EMPTY_GRADE, chosenOption, labels)
      : setStatus(question, EMPTY_GRADE, status, labels)
  if (grade.status !== 'wrong') return grade
  // Đã có nguyên nhân trong kho lỗi thì không cần chép lại lời AI vào ghi chú.
  const note = wrongStep ?? (grade.errorId ? '' : (reason ?? ''))
  return { ...grade, note: note.slice(0, RESULT_NOTE_MAX) }
}

export interface Applied {
  draft: GradingDraft
  suggestions: Suggestions
  /** Số câu AI đã điền. */
  filled: number
  /** Số câu giữ nguyên vì gia sư đã tự chấm. */
  kept: number
}

/**
 * Điền đề xuất vào bản chấm. Câu gia sư đã chấm trong lần mở này thì giữ nguyên; câu còn trống, còn
 * nguyên kết quả đã lưu, hoặc do AI điền mà gia sư chưa duyệt thì được thay.
 */
export function applySuggestions(input: {
  questions: readonly Question[]
  initial: GradingDraft
  draft: GradingDraft
  suggestions: Suggestions
  items: readonly PhotoGradeItem[]
  labels: CauseLabels
}): Applied {
  const { questions, initial, draft, suggestions, items, labels } = input
  const itemById = new Map(items.map((item) => [item.questionId, item]))
  const isReplaceable = ({ id }: Question) => {
    const suggestion = suggestions[id]
    return suggestion ? !suggestion.isReviewed : gradeOf(draft, id) === gradeOf(initial, id)
  }
  const read = questions.flatMap((question) => {
    const item = itemById.get(question.id)
    return item ? [{ question, item }] : []
  })
  const filled = read
    .filter(({ question }) => isReplaceable(question))
    .map(({ question, item }): [string, Suggestion] => [
      question.id,
      {
        confidence: item.confidence,
        wrongStep: item.wrongStep ?? null,
        reason: item.reason ?? null,
        grade: gradeFrom(question, item, labels),
        isReviewed: false,
      },
    ])
  const grades = filled.map(([id, { grade }]) => [id, grade] as const)
  return {
    draft: { ...draft, grades: { ...draft.grades, ...Object.fromEntries(grades) } },
    suggestions: { ...suggestions, ...Object.fromEntries(filled) },
    filled: filled.length,
    kept: read.length - filled.length,
  }
}

/** Gia sư đổi dấu chấm hoặc phương án của AI thì ghi chú AI viết cho kết quả cũ không còn đúng. */
export function withoutStaleNote(
  after: QuestionGrade,
  suggestion: Suggestion | undefined,
): QuestionGrade {
  if (!suggestion || suggestion.grade.note === '' || after.note !== suggestion.grade.note) {
    return after
  }
  const isSame =
    after.status === suggestion.grade.status && after.chosen === suggestion.grade.chosen
  return isSame ? after : { ...after, note: '' }
}

export const markReviewed = (suggestions: Suggestions, questionId: string): Suggestions => {
  const suggestion = suggestions[questionId]
  if (!suggestion || suggestion.isReviewed) return suggestions
  return { ...suggestions, [questionId]: { ...suggestion, isReviewed: true } }
}

/** Số thứ tự (từ 1) các câu AI đọc không chắc mà gia sư chưa xem lại. */
export const reviewNumbers = (questions: readonly Question[], suggestions: Suggestions): number[] =>
  questions.flatMap(({ id }, index) => (needsReview(suggestions[id]) ? [index + 1] : []))
