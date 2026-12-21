import { describe, expect, it } from 'vitest'
import {
  canRender,
  joinVietnamese,
  renderTemplate,
  TemplateError,
  templateVariables,
} from './render'

describe('render', () => {
  it('thay biến nhưng không đụng LaTeX', () => {
    const template = '{ten} tính $\\frac{a}{b}$, $2^{10}$ và $2{,}5$ – {Xung_ho} khen {ten}.'
    expect(templateVariables(template)).toEqual(['ten', 'Xung_ho'])
    expect(renderTemplate(template, { ten: 'Minh', Xung_ho: 'Cô' })).toBe(
      'Minh tính $\\frac{a}{b}$, $2^{10}$ và $2{,}5$ – Cô khen Minh.',
    )
  })

  it('mẫu thiếu dữ liệu: canRender = false, renderTemplate ném lỗi', () => {
    expect(canRender('{ky_nang_yeu_2}', { ky_nang_yeu_2: ' ' })).toBe(false)
    expect(() => renderTemplate('{ten}', {})).toThrow(TemplateError)
  })

  it('ghép danh sách kiểu tiếng Việt', () => {
    expect(joinVietnamese([])).toBe('')
    expect(joinVietnamese(['A'])).toBe('A')
    expect(joinVietnamese(['A', 'B', 'C'])).toBe('A, B và C')
  })
})
