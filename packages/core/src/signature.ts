import type { Question } from '@dvs/shared'

/** Phần nội dung của câu hỏi ảnh hưởng đến kết quả kiểm tra chéo. */
export type SignedQuestion = Pick<Question, 'text' | 'answer'> & Pick<Partial<Question>, 'choices'>

/** Băm cyrb53: 53 bit, thuần JS (chạy được cả trình duyệt lẫn Node), không dùng cho mật mã. */
function hash53(input: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  const value = 4294967296 * (2097151 & h2) + (h1 >>> 0)
  return value.toString(16).padStart(14, '0')
}

/** Chữ ký nội dung một câu (đề bài + phương án + đáp án), dùng để đánh dấu "đã cũ" (R3). */
export function questionSignature(question: SignedQuestion): string {
  return hash53(JSON.stringify([question.text, question.choices ?? null, question.answer]))
}

/**
 * Chữ ký nội dung cả đề: chuỗi hex ổn định, đổi khi thêm/xóa câu hoặc sửa đề bài, phương án,
 * đáp án của một câu. Không phụ thuộc thứ tự câu, vì đổi chỗ câu không làm kết quả kiểm tra chéo
 * sai đi (lời giải, mức độ, kỹ năng cũng không ảnh hưởng).
 */
export function examSignature(questions: readonly SignedQuestion[]): string {
  const parts = questions.map(questionSignature).sort()
  return hash53(JSON.stringify(parts))
}
