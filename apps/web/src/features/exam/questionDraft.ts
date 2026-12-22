/** Bản nháp của một câu trong ngăn sửa (F05): logic thuần. */
import { questionSignature } from '@dvs/core'
import {
  type ChoiceLetter,
  ChoiceLetterSchema,
  type Level,
  type Question,
  type QuestionEdit,
  QuestionEditSchema,
  type QuestionType,
} from '@dvs/shared'

export const LETTERS = ChoiceLetterSchema.options

/** Giới hạn độ dài, khớp với schema câu hỏi ở máy chủ. */
export const TEXT_MAX = 4000
export const CHOICE_MAX = 500
export const ANSWER_MAX = 1000
export const SOLUTION_MAX = 2000

export type Choices = readonly [string, string, string, string]

export interface QuestionDraft {
  type: QuestionType
  level: Level
  skillId: string
  text: string
  /** Giữ cả khi là câu tự luận, để đổi loại qua lại không mất chữ đã gõ. */
  choices: Choices
  /** Đáp án trắc nghiệm; `null` = chưa chọn. */
  correct: ChoiceLetter | null
  /** Đáp án tự luận. */
  answer: string
  solution: string
}

/** Ô nhập có thể báo lỗi; phương án là "choices.0" … "choices.3". */
export type DraftField = 'text' | 'answer' | 'solution' | 'skillId' | `choices.${number}`
export type DraftErrors = Partial<Record<DraftField, string>>

const EMPTY_CHOICES: Choices = ['', '', '', '']

export function draftOf(question: Question): QuestionDraft {
  const { type, level, skillId, text, choices, answer, solution } = question
  const [a = '', b = '', c = '', d = ''] = choices ?? EMPTY_CHOICES
  const letter = ChoiceLetterSchema.safeParse(answer)
  return {
    type,
    level,
    skillId,
    text,
    choices: [a, b, c, d],
    correct: type === 'mcq' && letter.success ? letter.data : null,
    answer: type === 'essay' ? answer : '',
    solution,
  }
}

export const blankDraft = (skillId: string): QuestionDraft => ({
  type: 'mcq',
  level: 'medium',
  skillId,
  text: '',
  choices: EMPTY_CHOICES,
  correct: null,
  answer: '',
  solution: '',
})

export function withChoice(draft: QuestionDraft, index: number, value: string): QuestionDraft {
  const [a, b, c, d] = draft.choices.map((choice, i) => (i === index ? value : choice))
  return { ...draft, choices: [a ?? '', b ?? '', c ?? '', d ?? ''] }
}

/**
 * Nguyên nhân sai gắn với từng phương án chỉ còn đúng khi phương án đó không đổi và vẫn là phương án
 * sai. Giữ nhầm thì lúc chấm sẽ gợi ý sai nguyên nhân.
 */
function keptDistractors(draft: QuestionDraft, original: Question | undefined) {
  if (!original?.distractors) return undefined
  const kept = LETTERS.flatMap((letter, index) => {
    const reason = original.distractors?.[letter]
    const isSame = original.choices?.[index] === draft.choices[index]?.trim()
    return reason !== undefined && isSame && letter !== draft.correct ? [[letter, reason]] : []
  })
  return kept.length > 0 ? Object.fromEntries(kept) : undefined
}

const REQUIRED: Readonly<Record<string, string>> = {
  text: 'Nhập nội dung câu hỏi.',
  solution: 'Nhập lời giải ngắn.',
  skillId: 'Chọn một kỹ năng.',
}

function messageFor(field: string, draft: QuestionDraft): string {
  if (field.startsWith('choices')) return 'Nhập nội dung phương án.'
  if (field === 'answer') {
    return draft.type === 'mcq' ? 'Chọn phương án đúng.' : 'Nhập đáp án.'
  }
  return REQUIRED[field] ?? 'Nội dung chưa hợp lệ.'
}

export type DraftResult = { ok: true; edit: QuestionEdit } | { ok: false; errors: DraftErrors }

/** Kiểm tra bằng đúng schema của API; `original` vắng nghĩa là câu mới. */
export function parseDraft(draft: QuestionDraft, original?: Question): DraftResult {
  const distractors = draft.type === 'mcq' ? keptDistractors(draft, original) : undefined
  const parsed = QuestionEditSchema.safeParse({
    ...(original ? { id: original.id } : {}),
    type: draft.type,
    level: draft.level,
    skillId: draft.skillId,
    target: original?.target ?? null,
    text: draft.text,
    answer: draft.type === 'mcq' ? (draft.correct ?? '') : draft.answer,
    solution: draft.solution,
    ...(draft.type === 'mcq' ? { choices: draft.choices } : {}),
    ...(distractors ? { distractors } : {}),
  })
  if (parsed.success) return { ok: true, edit: parsed.data }
  const errors = Object.fromEntries(
    parsed.error.issues.map(({ path }) => {
      const field = path.join('.')
      return [field, messageFor(field, draft)]
    }),
  )
  return { ok: false, errors }
}

export const isSameDraft = (a: QuestionDraft, b: QuestionDraft): boolean =>
  JSON.stringify(a) === JSON.stringify(b)

/** R3: lưu bản nháp này thì kết quả kiểm tra chéo đang có của câu sẽ thành "đã cũ". */
export function willOutdateVerify(draft: QuestionDraft, original: Question): boolean {
  if (original.verifyStatus === 'none' || original.verifyStatus === 'stale') return false
  const next = {
    text: draft.text.trim(),
    answer: draft.type === 'mcq' ? (draft.correct ?? '') : draft.answer.trim(),
    ...(draft.type === 'mcq' ? { choices: draft.choices.map((choice) => choice.trim()) } : {}),
  }
  return questionSignature(next) !== questionSignature(original)
}
