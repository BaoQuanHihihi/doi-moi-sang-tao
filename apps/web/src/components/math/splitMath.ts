export type MathSegment =
  { type: 'text' | 'bold'; value: string } | { type: 'math'; value: string; display: boolean }

/** `$$…$$` trước `$…$`; `\$` là dấu đô la thường, cả ở ngoài lẫn trong công thức. */
const PATTERN = /\$\$((?:\\[\s\S]|[^\\$])+)\$\$|\$((?:\\[\s\S]|[^\\$])+)\$|\*\*([^*]+)\*\*/g

const unescapeDollar = (text: string) => text.replaceAll('\\$', '$')

/**
 * Tách nội dung câu hỏi thành chữ thường, chữ đậm (`**…**`) và công thức.
 * Dấu `$` lẻ không có cặp được giữ nguyên như chữ, để đang gõ dở vẫn đọc được.
 */
export function splitMath(source: string): MathSegment[] {
  // Che `\$` bằng ký tự riêng để biểu thức chính quy không coi nó là dấu mở công thức.
  const masked = source.replaceAll('\\$', '\uE000')
  const restore = (text: string, inMath = false) => {
    const escaped = text.replaceAll('\uE000', '\\$')
    return inMath ? escaped : unescapeDollar(escaped)
  }
  const segments: MathSegment[] = []
  let cursor = 0
  for (const match of masked.matchAll(PATTERN)) {
    if (match.index > cursor) {
      segments.push({ type: 'text', value: restore(masked.slice(cursor, match.index)) })
    }
    const [whole, display, inline, bold] = match
    if (bold !== undefined) segments.push({ type: 'bold', value: restore(bold) })
    else {
      const tex = display ?? inline ?? ''
      segments.push({ type: 'math', value: restore(tex, true), display: display !== undefined })
    }
    cursor = match.index + whole.length
  }
  if (cursor < masked.length) segments.push({ type: 'text', value: restore(masked.slice(cursor)) })
  return segments
}
