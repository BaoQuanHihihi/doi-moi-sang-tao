import { flushSync } from 'react-dom'
import { insertFormula } from './formulas'

/** Ô đang gõ và cách ghi giá trị mới vào bản nháp. */
export interface InsertTarget {
  element: HTMLInputElement | HTMLTextAreaElement
  change: (value: string) => void
}

/** Chèn công thức vào đúng chỗ con trỏ, rồi đặt con trỏ ngay sau phần vừa chèn để gõ tiếp. */
export function insertInto({ element, change }: InsertTarget, tex: string): void {
  const start = element.selectionStart ?? element.value.length
  const { value, caret } = insertFormula(element.value, start, element.selectionEnd ?? start, tex)
  if (element.maxLength >= 0 && value.length > element.maxLength) return
  // Con trỏ chỉ đặt được sau khi ô đã mang giá trị mới.
  flushSync(() => change(value))
  element.focus()
  element.setSelectionRange(caret, caret)
}
