/** Phần dùng chung của chế độ mock: chọn mẫu khớp nhất, tra câu mẫu, lượt dùng 0 token. */
import { type MockData, type MockQuestion, normalizeQuestionText } from '@dvs/mock-data'
import type { AiUsage } from '../types'

export const MOCK_MODEL = 'mock'

export function mockUsage(): AiUsage {
  return { provider: 'mock', model: MOCK_MODEL, inputTokens: 0, outputTokens: 0, calls: 1 }
}

/** Số điều kiện đặt ra trong `when` (càng nhiều càng cụ thể). */
export function specificity(when: object): number {
  return Object.values(when).filter((value) => value !== undefined).length
}

/**
 * Các mẫu thỏa điều kiện và dùng được (đủ biến), cụ thể nhất trước; cùng độ cụ thể thì giữ thứ tự
 * trong file.
 */
export function rankMatching<T extends { when: object }>(
  items: readonly T[],
  matches: (item: T) => boolean,
): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => matches(item))
    .sort((a, b) => specificity(b.item.when) - specificity(a.item.when) || a.index - b.index)
    .map(({ item }) => item)
}

const textIndexCache = new WeakMap<MockData, Map<string, MockQuestion>>()

/** Tra câu mẫu theo `sourceId`, không có thì theo nội dung đề đã chuẩn hóa. */
export function findMockQuestion(
  data: MockData,
  sourceId: string | undefined,
  text: string,
): MockQuestion | undefined {
  const byId = sourceId ? data.questionById.get(sourceId) : undefined
  if (byId) return byId
  let index = textIndexCache.get(data)
  if (!index) {
    index = new Map(
      data.questions.map((question) => [normalizeQuestionText(question.text), question]),
    )
    textIndexCache.set(data, index)
  }
  return index.get(normalizeQuestionText(text))
}

const LETTERS = ['A', 'B', 'C', 'D'] as const

/** Một phương án sai: ưu tiên phương án gắn lỗi thường gặp. */
export function wrongLetter(question: Pick<MockQuestion, 'answer' | 'distractors'>): string {
  const wrong = LETTERS.filter((letter) => letter !== question.answer)
  const tagged = wrong.find((letter) => Boolean(question.distractors?.[letter]))
  return tagged ?? wrong[0] ?? 'A'
}
