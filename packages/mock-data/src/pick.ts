/**
 * Chọn câu cho đề ở chế độ mock (docs/05 §9):
 * 1. Lọc theo lớp, chủ đề/kỹ năng, loại, mức.
 * 2. Ưu tiên kỹ năng đang hổng và câu có `target` khớp từ khóa "Gia sư muốn tập trung".
 * 3. Loại câu đã giao; thiếu thì nới dần: bỏ điều kiện kỹ năng → chủ đề khác cùng lớp →
 *    cho phép câu đã giao (lâu nhất trước).
 * 4. Trộn ổn định theo hạt giống; xếp trắc nghiệm trước, mỗi phần từ dễ đến khó.
 * Loại và mức là điều kiện cứng: không đủ câu thì báo thiếu chứ không đổi mức hay lặp câu.
 */
import type { Grade, Level, Mix, QuestionType } from '@dvs/shared'
import type { MockQuestion } from './loader'
import { createRng, shuffle } from './random'

const TYPES: readonly QuestionType[] = ['mcq', 'essay']
const LEVELS: readonly Level[] = ['easy', 'medium', 'hard']

const GAP_BONUS = 2

/** Từ quá phổ biến, bỏ khi so khớp "Gia sư muốn tập trung" với `target`. */
const STOPWORDS = new Set([
  'bị',
  'các',
  'cho',
  'có',
  'của',
  'để',
  'đó',
  'em',
  'hay',
  'khi',
  'không',
  'là',
  'lại',
  'mà',
  'một',
  'này',
  'những',
  'ở',
  'ra',
  'thì',
  'theo',
  'trong',
  'từ',
  'và',
  'vào',
  'với',
  'được',
])

/** Câu đã giao cho em đó. */
export interface PickRecent {
  readonly sourceId?: string | undefined
  readonly text: string
}

export interface PickRequest {
  readonly grade: Grade
  readonly topicIds: readonly string[]
  /** Kỹ năng gia sư chọn; rỗng = mọi kỹ năng của các chủ đề. */
  readonly skillIds: readonly string[]
  readonly gapSkillIds: readonly string[]
  readonly mix: Mix
  readonly focusText?: string | undefined
  /** Câu đã giao, mới nhất trước. */
  readonly recent: readonly PickRecent[]
  /** Đề đầu vào: ưu tiên trải đều kỹ năng hơn là nhắm lỗ hổng. */
  readonly spreadSkills: boolean
  readonly seed: number
}

export interface PickResult {
  /** Trắc nghiệm trước, mỗi phần từ dễ đến khó. */
  readonly questions: readonly MockQuestion[]
  /** Số câu còn thiếu theo loại × mức (kho không đủ câu phù hợp). */
  readonly missing: Mix
}

/** Chuẩn hóa nội dung câu để so trùng (chữ thường, gộp khoảng trắng). */
export function normalizeQuestionText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length >= 2 && !STOPWORDS.has(word))
}

function emptyMix(): Mix {
  return { mcq: { easy: 0, medium: 0, hard: 0 }, essay: { easy: 0, medium: 0, hard: 0 } }
}

interface Candidate {
  readonly question: MockQuestion
  /** 0–2: câu mới theo phạm vi kỹ năng → chủ đề → lớp; 3–5: câu đã giao, cùng thứ tự phạm vi. */
  readonly tier: number
  readonly score: number
  /** Đã giao bao lâu: số lớn = giao lâu hơn; 0 với câu mới. */
  readonly age: number
  readonly order: number
}

function buildCandidates(pool: readonly MockQuestion[], request: PickRequest): Candidate[] {
  const requested = new Set(request.skillIds)
  const topics = new Set(request.topicIds)
  const gaps = new Set(request.gapSkillIds)
  const focus = new Set(tokenize(request.focusText ?? ''))
  const recentIds = new Map<string, number>()
  const recentTexts = new Map<string, number>()
  request.recent.forEach((item, index) => {
    if (item.sourceId && !recentIds.has(item.sourceId)) recentIds.set(item.sourceId, index)
    const text = normalizeQuestionText(item.text)
    if (!recentTexts.has(text)) recentTexts.set(text, index)
  })

  const inGrade = pool.filter((question) => question.grade === request.grade)
  const order = new Map(
    shuffle(
      inGrade.map((question) => question.id),
      createRng(request.seed),
    ).map((id, index) => [id, index]),
  )

  return inGrade.map((question) => {
    const primary =
      requested.size > 0 ? requested.has(question.skillId) : topics.has(question.topicId)
    const scope = primary ? 0 : topics.has(question.topicId) ? 1 : 2
    const recentIndex =
      recentIds.get(question.id) ?? recentTexts.get(normalizeQuestionText(question.text))
    const overlap = question.target
      ? tokenize(question.target).filter((word) => focus.has(word)).length
      : 0
    return {
      question,
      tier: recentIndex === undefined ? scope : 3 + scope,
      score: (gaps.has(question.skillId) ? GAP_BONUS : 0) + overlap,
      age: recentIndex ?? 0,
      order: order.get(question.id) ?? 0,
    }
  })
}

function compareKeys(a: readonly number[], b: readonly number[]): number {
  for (let index = 0; index < a.length; index += 1) {
    const diff = (a[index] ?? 0) - (b[index] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

/** Chọn câu theo cơ cấu `mix`; không đổi dữ liệu đầu vào. */
export function pickQuestions(pool: readonly MockQuestion[], request: PickRequest): PickResult {
  const candidates = buildCandidates(pool, request)
  const picked = new Set<string>()
  const skillUse = new Map<string, number>()
  const questions: MockQuestion[] = []
  const missing = emptyMix()

  const keyOf = (candidate: Candidate): number[] => {
    const use = skillUse.get(candidate.question.skillId) ?? 0
    const preference = request.spreadSkills ? [use, -candidate.score] : [-candidate.score, use]
    return [candidate.tier, ...preference, -candidate.age, candidate.order]
  }

  for (const type of TYPES) {
    for (const level of LEVELS) {
      for (let slot = 0; slot < request.mix[type][level]; slot += 1) {
        let best: Candidate | undefined
        let bestKey: number[] = []
        for (const candidate of candidates) {
          const { question } = candidate
          if (question.type !== type || question.level !== level || picked.has(question.id)) {
            continue
          }
          const key = keyOf(candidate)
          if (!best || compareKeys(key, bestKey) < 0) {
            best = candidate
            bestKey = key
          }
        }
        if (!best) {
          missing[type][level] += 1
          continue
        }
        picked.add(best.question.id)
        skillUse.set(best.question.skillId, (skillUse.get(best.question.skillId) ?? 0) + 1)
        questions.push(best.question)
      }
    }
  }
  return { questions, missing }
}
