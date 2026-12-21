/**
 * Chuẩn hóa đáp án để so khớp (F06): hạ chữ thường, bỏ `$`, `\left`, `\right`, các khoảng
 * trắng LaTeX (`\,` `\;` `\!` `\ `), mọi khoảng trắng, dấu chấm cuối; `\dfrac`/`\tfrac` → `\frac`;
 * `{,}` → `,`; bỏ tiền tố một chữ cái như `x=`.
 *
 * `\left`/`\right` chỉ bị bỏ khi đứng riêng, để không làm hỏng lệnh dài hơn như `\rightarrow`.
 */
export function normalizeAnswer(raw: string | null | undefined): string {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/\$/g, '')
    .replace(/\\(?:left|right)(?![a-z])/g, '')
    .replace(/\\[,;! ]/g, '')
    .replace(/\\[dt]frac/g, '\\frac')
    .replace(/\{,\}/g, ',')
    .replace(/\s+/g, '')
    .replace(/[.。]+$/, '')
    .replace(/^[a-z]=/, '')
}

/** Chữ cái A–D đứng riêng đầu tiên trong câu trả lời ("B", "b.", "Đáp án: C", "a) 2x"). */
function choiceLetter(raw: string): string | undefined {
  const match = /(?:^|[^\p{L}])([A-Da-d])(?![\p{L}])/u.exec(raw)
  return match?.[1]?.toUpperCase()
}

/**
 * So khớp hai đáp án (F06). Trắc nghiệm so chữ cái A–D; tự luận so chuỗi đã chuẩn hóa.
 * Đáp án rỗng (hoặc không tìm được chữ cái) không bao giờ khớp.
 */
export function answersMatch(a: string, b: string, isMcq: boolean): boolean {
  if (isMcq) {
    const letterA = choiceLetter(a)
    return letterA !== undefined && letterA === choiceLetter(b)
  }
  const normalized = normalizeAnswer(a)
  return normalized !== '' && normalized === normalizeAnswer(b)
}
