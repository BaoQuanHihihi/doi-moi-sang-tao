/** Bản chấm đang làm dở (F07, R2): logic thuần, không đụng tới giao diện. */
import {
  type ChoiceLetter,
  ERROR_ID_PATTERN,
  type Fit,
  type Grading,
  type GradingRequest,
  type GradingRequestResult,
  type GradingSource,
  type Question,
  type ResultStatus,
} from '@dvs/shared'

export interface QuestionGrade {
  /** `null` = chưa chấm. */
  status: ResultStatus | null
  /** Phương án em khoanh (trắc nghiệm). */
  chosen: ChoiceLetter | null
  note: string
  /** Lỗi trong kho lỗi được chọn làm nguyên nhân. */
  errorId: string | null
}

export interface GradingDraft {
  fit: Fit | null
  grades: Readonly<Record<string, QuestionGrade>>
}

/** Một nguyên nhân để chạm chọn; `id: null` là mô tả tự do của AI, không có trong kho lỗi. */
export interface Cause {
  id: string | null
  label: string
}

/** Nhãn lỗi trong kho, tra theo mã. */
export type CauseLabels = ReadonlyMap<string, string>

export const EMPTY_GRADE: QuestionGrade = { status: null, chosen: null, note: '', errorId: null }

const statusOf = (question: Question, letter: ChoiceLetter): ResultStatus =>
  letter === question.answer ? 'correct' : 'wrong'

/** Chấm lại thì điền sẵn kết quả cũ; câu trắc nghiệm tính lại theo đáp án hiện tại của đề. */
export function createGradingDraft(
  questions: readonly Question[],
  grading: Grading | null,
): GradingDraft {
  const results = new Map(grading?.results.map((result) => [result.questionId, result]))
  const grades = questions.map((question): [string, QuestionGrade] => {
    const result = results.get(question.id)
    if (!result) return [question.id, EMPTY_GRADE]
    const status = result.chosenOption ? statusOf(question, result.chosenOption) : result.status
    return [
      question.id,
      {
        status,
        chosen: result.chosenOption ?? null,
        note: result.note ?? '',
        errorId: status === 'correct' ? null : (result.errorId ?? null),
      },
    ]
  })
  return { fit: grading?.fit ?? null, grades: Object.fromEntries(grades) }
}

export const gradeOf = (draft: GradingDraft, questionId: string): QuestionGrade =>
  draft.grades[questionId] ?? EMPTY_GRADE

export const withGrade = (
  draft: GradingDraft,
  questionId: string,
  grade: QuestionGrade,
): GradingDraft => ({ ...draft, grades: { ...draft.grades, [questionId]: grade } })

/** Nguyên nhân gắn sẵn với phương án sai em đã khoanh. */
export function trapOf(question: Question, chosen: ChoiceLetter | null): string | null {
  return (chosen && question.distractors?.[chosen]) || null
}

/** Ghi chú do lần chạm nguyên nhân trước điền vào, không phải chữ gia sư tự gõ. */
function isNoteFromCause(question: Question, grade: QuestionGrade, labels: CauseLabels): boolean {
  const note = grade.note.trim()
  if (note === '') return false
  const picked = grade.errorId ? labels.get(grade.errorId) : undefined
  return note === picked || note === trapOf(question, grade.chosen)
}

/** Ghi chú còn giữ khi nguyên nhân cũ không còn đúng nữa. */
const ownNote = (question: Question, grade: QuestionGrade, labels: CauseLabels): string =>
  isNoteFromCause(question, grade, labels) ? '' : grade.note

/** Khoanh phương án nào thì tự biết đúng hay sai, và chọn sẵn nguyên nhân nếu có trong kho lỗi. */
export function chooseOption(
  question: Question,
  grade: QuestionGrade,
  chosen: ChoiceLetter,
  labels: CauseLabels,
): QuestionGrade {
  if (grade.chosen === chosen) return grade
  const status = statusOf(question, chosen)
  const trap = status === 'wrong' ? trapOf(question, chosen) : null
  return {
    chosen,
    status,
    note: ownNote(question, grade, labels),
    errorId: trap && ERROR_ID_PATTERN.test(trap) ? trap : null,
  }
}

/** Bấm Đúng, Sai hoặc Bỏ trống. Phương án đã khoanh mà trái với nút vừa bấm thì bỏ. */
export function setStatus(
  question: Question,
  grade: QuestionGrade,
  status: ResultStatus,
  labels: CauseLabels,
): QuestionGrade {
  if (grade.status === status) return grade
  const isRight = status === 'correct'
  return {
    status,
    note: ownNote(question, grade, labels),
    // Câu trắc nghiệm làm đúng thì chắc chắn em khoanh đáp án.
    chosen: isRight && question.type === 'mcq' ? (question.answer as ChoiceLetter) : null,
    errorId: null,
  }
}

export const isCausePicked = (grade: QuestionGrade, cause: Cause): boolean =>
  cause.id === null ? grade.note === cause.label : grade.errorId === cause.id

/** Chạm một nguyên nhân: chọn và điền ghi chú; chạm lại thì bỏ cả hai. Chữ gia sư tự gõ được giữ. */
export function toggleCause(
  question: Question,
  grade: QuestionGrade,
  cause: Cause,
  labels: CauseLabels,
): QuestionGrade {
  const note = ownNote(question, grade, labels)
  if (isCausePicked(grade, cause)) {
    return { ...grade, errorId: null, note: note.trim() === cause.label ? '' : note }
  }
  return { ...grade, errorId: cause.id, note: note.trim() === '' ? cause.label : note }
}

/** "Không ghi chú": bỏ cả ghi chú lẫn nguyên nhân. */
export const clearNote = (grade: QuestionGrade): QuestionGrade => ({
  ...grade,
  note: '',
  errorId: null,
})

/** Số thứ tự (từ 1) của các câu chưa chấm. */
export const ungradedNumbers = (questions: readonly Question[], draft: GradingDraft): number[] =>
  questions.flatMap(({ id }, index) => (gradeOf(draft, id).status === null ? [index + 1] : []))

function toResult(questionId: string, grade: QuestionGrade): GradingRequestResult {
  const note = grade.note.trim()
  return {
    questionId,
    ...(grade.status ? { status: grade.status } : {}),
    ...(grade.chosen ? { chosenOption: grade.chosen } : {}),
    ...(note ? { note } : {}),
    // Luôn gửi cho câu chưa đúng: `null` báo máy chủ đừng tự gắn lỗi gia sư đã bỏ.
    ...(grade.status === 'correct' ? {} : { errorId: grade.errorId }),
  }
}

/** Dữ liệu gửi `PUT /grading`, hoặc `null` khi chưa đủ điều kiện R2. */
export function toGradingRequest(
  questions: readonly Question[],
  draft: GradingDraft,
  durationSec: number,
  source: GradingSource = 'manual',
): GradingRequest | null {
  if (draft.fit === null || ungradedNumbers(questions, draft).length > 0) return null
  return {
    fit: draft.fit,
    durationSec,
    source,
    results: questions.map(({ id }) => toResult(id, gradeOf(draft, id))),
  }
}
