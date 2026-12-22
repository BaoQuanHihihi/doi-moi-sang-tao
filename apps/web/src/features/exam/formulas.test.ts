import katex from 'katex'
import { expect, test } from 'vitest'
import { COMMON_FORMULAS, insertFormula, MORE_FORMULAS } from './formulas'

test('mọi công thức trên thanh chèn đều hiển thị được', () => {
  for (const { tex } of [...COMMON_FORMULAS, ...MORE_FORMULAS]) {
    expect(() => katex.renderToString(tex)).not.toThrow()
  }
})

test('chèn ngoài công thức thì tự bọc $…$ và đặt con trỏ ngay sau', () => {
  expect(insertFormula('Tính  nhé', 5, 5, '\\pi')).toEqual({ value: 'Tính $\\pi$ nhé', caret: 10 })
})

test('chèn trong công thức thì không bọc thêm', () => {
  expect(insertFormula('Cho $x  3$', 7, 7, '\\le')).toEqual({ value: 'Cho $x \\le 3$', caret: 10 })
})

test('trong $$…$$ cũng là đang ở trong công thức', () => {
  expect(insertFormula('$$x$$', 3, 3, '\\pi').value).toBe('$$x\\pi$$')
  expect(insertFormula('$$x$$ ', 6, 6, '\\pi').value).toBe('$$x$$ $\\pi$')
})

test('dấu \\$ không mở công thức', () => {
  expect(insertFormula('giá 5\\$ ', 8, 8, '\\pi').value).toBe('giá 5\\$ $\\pi$')
})

test('lệnh không dính vào chữ cái đứng sau', () => {
  expect(insertFormula('$ab$', 2, 2, '\\le').value).toBe('$a\\le b$')
})

test('thay phần đang chọn', () => {
  expect(insertFormula('Tính abc', 5, 8, 'x^{n}').value).toBe('Tính $x^{n}$')
})
