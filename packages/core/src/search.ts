/** Tìm chữ tiếng Việt không phân biệt dấu, dùng chung cho ngân hàng câu hỏi và kho lỗi. */

/** "Đổi  dấu" → "doi dau" */
export const foldText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('đ', 'd')
    .replace(/\s+/g, ' ')
    .trim()

/** Khớp từ đầu một từ: "hi" không khớp "đồ thị". */
function wordStart(needle: string): RegExp {
  const escaped = needle.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')
  return new RegExp(/^\p{L}/u.test(needle) ? `(?<!\\p{L})${escaped}` : escaped, 'u')
}

/**
 * Lọc theo từ khóa, giữ thứ tự. Có mục chứa nguyên cụm thì chỉ lấy các mục đó; không có thì lấy mục
 * chứa đủ các từ. Âm tiết tiếng Việt ngắn nên khớp rời từng từ kéo theo nhiều kết quả lạc đề.
 */
export function searchItems<T>(
  items: readonly T[],
  query: string,
  textOf: (item: T) => string,
): readonly T[] {
  const phrase = foldText(query)
  if (phrase === '') return items
  const texts = items.map((item) => foldText(textOf(item)))
  const matching = (patterns: readonly RegExp[]) =>
    items.filter((_, index) => patterns.every((pattern) => pattern.test(texts[index] ?? '')))
  const exact = matching([wordStart(phrase)])
  return exact.length > 0 ? exact : matching(phrase.split(' ').map(wordStart))
}
