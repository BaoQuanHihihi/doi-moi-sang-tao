/** Thanh chèn công thức (F05): danh sách ký hiệu và phép chèn vào ô đang gõ. */
export interface FormulaButton {
  /** Chữ trên nút. */
  label: string
  /** Trình đọc màn hình đọc câu này. */
  name: string
  tex: string
}

/** Hay dùng ở THCS, luôn hiện. */
export const COMMON_FORMULAS: readonly FormulaButton[] = [
  { label: 'a/b', name: 'phân số', tex: '\\frac{a}{b}' },
  { label: '√', name: 'căn bậc hai', tex: '\\sqrt{x}' },
  { label: 'ⁿ√', name: 'căn bậc n', tex: '\\sqrt[n]{x}' },
  { label: 'xⁿ', name: 'lũy thừa', tex: 'x^{n}' },
  { label: 'xₙ', name: 'chỉ số dưới', tex: 'x_{n}' },
  { label: '≤', name: 'nhỏ hơn hoặc bằng', tex: '\\le' },
  { label: '≥', name: 'lớn hơn hoặc bằng', tex: '\\ge' },
  { label: '≠', name: 'khác', tex: '\\ne' },
  { label: '±', name: 'cộng trừ', tex: '\\pm' },
  { label: 'π', name: 'số pi', tex: '\\pi' },
  { label: '∈', name: 'thuộc', tex: '\\in' },
  { label: '⇒', name: 'suy ra', tex: '\\Rightarrow' },
  { label: '|x|', name: 'giá trị tuyệt đối', tex: '|x|' },
  { label: 'hệ pt', name: 'hệ phương trình', tex: '\\begin{cases} x+y=1 \\\\ x-y=3 \\end{cases}' },
  { label: 'góc', name: 'góc', tex: '\\widehat{ABC}' },
  { label: '△', name: 'tam giác', tex: '\\triangle ABC' },
  { label: 'độ', name: 'độ', tex: '^{\\circ}' },
]

/** Phần còn lại của bản thử, ít gặp ở lớp 6 đến 9. */
export const MORE_FORMULAS: readonly FormulaButton[] = [
  { label: 'vectơ', name: 'vectơ', tex: '\\overrightarrow{AB}' },
  { label: '∞', name: 'vô cực', tex: '\\infty' },
  { label: 'log', name: 'lôgarit', tex: '\\log_{a} x' },
  { label: 'Σ', name: 'tổng', tex: '\\sum_{k=1}^{n} a_k' },
  { label: 'lim', name: 'giới hạn', tex: '\\lim_{x\\to a} f(x)' },
  { label: '∫', name: 'tích phân', tex: '\\int_{a}^{b} f(x)\\,dx' },
  { label: 'ma trận', name: 'ma trận', tex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
]

/** Vị trí cuối chuỗi `before` có đang nằm trong `$…$` hoặc `$$…$$` không. */
function endsInsideMath(before: string): boolean {
  const marks = before.replaceAll('\\$', '').match(/\$\$|\$/g) ?? []
  return marks.length % 2 === 1
}

export interface Insertion {
  value: string
  /** Vị trí con trỏ sau khi chèn. */
  caret: number
}

/** Thay phần đang chọn bằng công thức; tự bọc `$…$` nếu con trỏ chưa nằm trong công thức. */
export function insertFormula(value: string, start: number, end: number, tex: string): Insertion {
  const before = value.slice(0, start)
  const after = value.slice(end)
  if (!endsInsideMath(before)) {
    const inserted = `$${tex}$`
    return { value: before + inserted + after, caret: start + inserted.length }
  }
  // `\le` dính vào chữ cái ngay sau sẽ thành lệnh khác (`\lex`), nên chèn thêm dấu cách.
  const gapBefore = /\\[a-z]+$/i.test(before) && /^[a-z]/i.test(tex) ? ' ' : ''
  const gapAfter = /\\[a-z]+$/i.test(tex) && /^[a-z]/i.test(after) ? ' ' : ''
  const inserted = gapBefore + tex + gapAfter
  return { value: before + inserted + after, caret: start + inserted.length }
}
