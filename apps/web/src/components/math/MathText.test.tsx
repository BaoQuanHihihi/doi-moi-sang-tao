// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { MathText } from './MathText'
import { splitMath } from './splitMath'

afterEach(cleanup)

describe('splitMath', () => {
  test('tách chữ, công thức trong dòng, công thức riêng dòng và chữ đậm', () => {
    expect(splitMath('Tính $2^3$ rồi $$x=1$$ là **đúng**.')).toEqual([
      { type: 'text', value: 'Tính ' },
      { type: 'math', value: '2^3', display: false },
      { type: 'text', value: ' rồi ' },
      { type: 'math', value: 'x=1', display: true },
      { type: 'text', value: ' là ' },
      { type: 'bold', value: 'đúng' },
      { type: 'text', value: '.' },
    ])
  })

  test('\\$ là dấu đô la thường; $ lẻ giữ nguyên', () => {
    expect(splitMath('Giá 5\\$ và $x$')).toEqual([
      { type: 'text', value: 'Giá 5$ và ' },
      { type: 'math', value: 'x', display: false },
    ])
    expect(splitMath('đang gõ $x^2')).toEqual([{ type: 'text', value: 'đang gõ $x^2' }])
  })

  test('giữ lệnh LaTeX có dấu gạch chéo', () => {
    expect(splitMath('$\\frac{1}{2}\\,\\text{m}$')).toEqual([
      { type: 'math', value: '\\frac{1}{2}\\,\\text{m}', display: false },
    ])
  })
})

describe('MathText', () => {
  test('dựng KaTeX kèm MathML cho trình đọc màn hình', () => {
    const { container } = render(<MathText>{'Tính $\\frac{1}{2}$'}</MathText>)
    expect(container.querySelector('.katex math mfrac')).not.toBeNull()
  })

  test('công thức sai cú pháp không làm hỏng trang', () => {
    const { container } = render(<MathText>{'Sai $\\frac{1$ hết'}</MathText>)
    expect(container.textContent).toContain('hết')
  })

  test('không chèn được HTML, liên kết hay script', () => {
    const { container } = render(
      <MathText>
        {'<img src=x onerror=alert(1)> $\\href{javascript:alert(1)}{a}$ $\\text{<script>}$'}
      </MathText>,
    )
    expect(container.querySelector('img, a, script')).toBeNull()
  })
})
