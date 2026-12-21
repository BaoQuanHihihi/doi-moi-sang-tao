/**
 * Thay biến trong mẫu câu của dữ liệu giả (docs/05 §5–§7), ví dụ `{ten}`, `{ti_le}`.
 *
 * Để không đụng vào LaTeX (`\frac{a}{b}`, `2^{10}`, `2{,}5`), một cặp ngoặc chỉ là biến khi:
 * tên bắt đầu bằng chữ cái Latinh, chỉ gồm chữ thường, số và `_` (cho phép chữ đầu viết hoa),
 * và ngay trước `{` KHÔNG phải chữ cái, `\`, `^`, `_` hay `}`.
 */

const PLACEHOLDER = /(?<![\p{L}\\^_}])\{([A-Za-z][a-z0-9_]*)\}/gu

/** Giá trị biến; `undefined` hoặc chuỗi rỗng = không có dữ liệu cho biến đó. */
export type TemplateVars = Readonly<Record<string, string | undefined>>

export class TemplateError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TemplateError'
  }
}

/** Tên các biến xuất hiện trong mẫu (không trùng, theo thứ tự xuất hiện). */
export function templateVariables(template: string): string[] {
  const names = [...template.matchAll(PLACEHOLDER)].map((match) => match[1] as string)
  return [...new Set(names)]
}

function hasValue(value: string | undefined): value is string {
  return value !== undefined && value.trim() !== ''
}

/** Mọi biến trong mẫu đều có giá trị (dùng để bỏ qua mẫu cần dữ liệu không có). */
export function canRender(template: string, vars: TemplateVars): boolean {
  return templateVariables(template).every((name) => hasValue(vars[name]))
}

/** Thay biến; ném `TemplateError` nếu mẫu cần một biến không có giá trị. */
export function renderTemplate(template: string, vars: TemplateVars): string {
  return template.replace(PLACEHOLDER, (_match, name: string) => {
    const value = vars[name]
    if (!hasValue(value)) throw new TemplateError(`Thiếu giá trị cho biến {${name}}.`)
    return value
  })
}

/** Ghép danh sách thành chuỗi tiếng Việt: "A", "A và B", "A, B và C". */
export function joinVietnamese(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} và ${items[items.length - 1]}`
}
