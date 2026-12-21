/**
 * Kiểm tra từng câu AI soạn (F03, R8): chuẩn hóa lỗi vặt (chữ cái đáp án, "A." đầu phương án,
 * phương án nhiễu gắn nhầm vào phương án đúng), rồi kiểm tra bằng `GeneratedQuestionSchema`,
 * kỹ năng hợp lệ và trùng lặp. Câu hỏng bị loại kèm lý do để nhắc AI khi gọi lại.
 */
import { getError, isValidSkillId } from '@dvs/curriculum'
import { normalizeQuestionText } from '@dvs/mock-data'
import {
  ERROR_ID_PATTERN,
  type GeneratedQuestion,
  GeneratedQuestionSchema,
  type QuestionType,
} from '@dvs/shared'

const LETTERS = ['A', 'B', 'C', 'D'] as const
const CHOICE_PREFIX = /^\s*[A-D]\s*[.):]\s+/
const ANSWER_LETTER = /^\s*(?:đáp án\s*)?\(?([A-Da-d])\)?(?:[.):]|\s|$)/i

type RawQuestion = Record<string, unknown>

function isRecord(value: unknown): value is RawQuestion {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeAnswerLetter(answer: unknown): unknown {
  if (typeof answer !== 'string') return answer
  const match = ANSWER_LETTER.exec(answer)
  return match?.[1] ? match[1].toUpperCase() : answer
}

/** Mã lỗi không có trong chương trình thì coi như "không rõ lỗi" (null). */
function normalizeDistractorValue(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  if (trimmed === '') return null
  if (ERROR_ID_PATTERN.test(trimmed) && getError(trimmed) === undefined) return null
  return trimmed
}

function normalizeDistractors(distractors: unknown, answer: unknown): unknown {
  if (!isRecord(distractors)) return distractors
  return Object.fromEntries(
    LETTERS.filter((letter) => letter !== answer && letter in distractors).map((letter) => [
      letter,
      normalizeDistractorValue(distractors[letter]),
    ]),
  )
}

function normalizeMcq(raw: RawQuestion): RawQuestion {
  const answer = normalizeAnswerLetter(raw.answer)
  const choices = Array.isArray(raw.choices)
    ? raw.choices.map((choice) =>
        typeof choice === 'string' ? choice.replace(CHOICE_PREFIX, '') : choice,
      )
    : raw.choices
  return { ...raw, answer, choices, distractors: normalizeDistractors(raw.distractors, answer) }
}

/** Câu tự luận: bỏ choices/distractors rỗng mà AI điền thừa. */
function normalizeEssay(raw: RawQuestion): RawQuestion {
  const { choices, distractors, ...rest } = raw
  const hasChoices = Array.isArray(choices) && choices.length > 0
  const hasDistractors = isRecord(distractors) && Object.keys(distractors).length > 0
  return {
    ...rest,
    ...(hasChoices ? { choices } : {}),
    ...(hasDistractors ? { distractors } : {}),
  }
}

/** Sửa các lỗi vặt; không đoán nội dung. `sourceId` do AI tự điền luôn bị bỏ. */
export function normalizeQuestion(raw: unknown): unknown {
  if (!isRecord(raw)) return raw
  const { sourceId: _ignored, ...rest } = raw
  const withNulls: RawQuestion = {
    ...Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== null)),
    target: typeof rest.target === 'string' && rest.target.trim() !== '' ? rest.target : null,
  }
  return withNulls.type === 'essay' ? normalizeEssay(withNulls) : normalizeMcq(withNulls)
}

export interface QuestionScope {
  /** Mã kỹ năng hợp lệ của đề. */
  skillIds: ReadonlySet<string>
  /** Loại câu được phép (theo cơ cấu). */
  types: ReadonlySet<QuestionType>
  /** Câu đã có (để không nhận câu trùng). */
  existing: readonly GeneratedQuestion[]
}

export interface QuestionCheck {
  questions: GeneratedQuestion[]
  /** Lý do loại từng câu (tiếng Việt), dùng làm lời nhắc khi gọi lại. */
  issues: string[]
}

function firstIssue(error: { issues: readonly { path: PropertyKey[]; message: string }[] }) {
  const issue = error.issues[0]
  if (!issue) return 'không đúng schema'
  const path = issue.path.map(String).join('.')
  return path ? `${path}: ${issue.message}` : issue.message
}

export function checkQuestions(raw: readonly unknown[], scope: QuestionScope): QuestionCheck {
  const seen = new Set(scope.existing.map((question) => normalizeQuestionText(question.text)))
  const questions: GeneratedQuestion[] = []
  const issues: string[] = []
  raw.forEach((item, index) => {
    const label = `Câu ${index + 1}`
    const parsed = GeneratedQuestionSchema.safeParse(normalizeQuestion(item))
    if (!parsed.success) {
      issues.push(`${label}: ${firstIssue(parsed.error)}`)
      return
    }
    const question = parsed.data
    if (!isValidSkillId(question.skillId) || !scope.skillIds.has(question.skillId)) {
      issues.push(`${label}: skillId "${question.skillId}" không có trong KỸ NĂNG HỢP LỆ`)
      return
    }
    if (!scope.types.has(question.type)) {
      issues.push(`${label}: đề không cần câu loại "${question.type}"`)
      return
    }
    const key = normalizeQuestionText(question.text)
    if (seen.has(key)) {
      issues.push(`${label}: trùng nội dung với một câu khác`)
      return
    }
    seen.add(key)
    questions.push(question)
  })
  return { questions, issues }
}
