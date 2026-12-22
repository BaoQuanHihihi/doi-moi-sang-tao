import { loadMockData } from '@dvs/mock-data'
import { describe, expect, test } from 'vitest'
import { sanitizeSvg } from './svgSanitize'

const wrap = (inner: string, attributes = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"${attributes}><path d="M0 0L5 5"/>${inner}</svg>`

describe('sanitizeSvg', () => {
  test.each([
    ['script', '<script>alert(1)</script>', /script|alert/],
    ['script trong CDATA', '<script><![CDATA[alert(1)]]></script>', /script|alert/],
    ['sự kiện', '<circle cx="1" cy="1" r="1" onclick="alert(1)"/>', /onclick|alert/],
    ['foreignObject', '<foreignObject><div>chữ lạ</div></foreignObject>', /foreignObject|chữ lạ/],
    ['liên kết', '<a href="javascript:alert(1)"><text>x</text></a>', /<a|href|javascript/],
    ['use bên ngoài', '<use xlink:href="https://xau.vn/a.svg#x"/>', /use|xau\.vn/],
    ['ảnh', '<image href="https://xau.vn/a.png"/>', /image|xau\.vn/],
    ['thẻ style', '<style>*{background:url(https://xau.vn)}</style>', /style|xau\.vn/],
    [
      'thuộc tính style',
      '<rect width="1" height="1" style="fill:url(https://xau.vn)"/>',
      /style|xau/,
    ],
    ['url ngoài', '<rect width="1" height="1" fill="url(https://xau.vn/#a)"/>', /xau\.vn/],
    ['url ngoài có khoảng trắng', '<rect width="1" fill="url( //xau.vn/#a )"/>', /xau\.vn/],
    ['animate', '<animate attributeName="href" to="javascript:alert(1)"/>', /animate|javascript/],
  ])('bỏ %s', (_name, inner, forbidden) => {
    const clean = sanitizeSvg(wrap(inner))
    expect(clean).toContain('<path d="M0 0L5 5"')
    expect(clean).not.toMatch(forbidden)
  })

  test('bỏ sự kiện trên thẻ gốc, giữ viewBox đúng chữ hoa', () => {
    const clean = sanitizeSvg(wrap('', ' onload="alert(1)"'))
    expect(clean).toContain('viewBox="0 0 10 10"')
    expect(clean).not.toContain('onload')
  })

  test('giữ tham chiếu nội bộ và marker', () => {
    const clean = sanitizeSvg(
      wrap(
        '<defs><marker id="m" markerWidth="4" refX="2"><path d="M0 0"/></marker></defs><line x1="0" x2="5" marker-end="url(#m)"/>',
      ),
    )
    expect(clean).toContain('marker-end="url(#m)"')
    expect(clean).toContain('markerWidth="4"')
  })

  test('thêm mô tả cho trình đọc màn hình, đã thoát ký tự đặc biệt', () => {
    expect(sanitizeSvg(wrap(''), 'Góc "A" < 90°')).toContain('aria-label="Góc &quot;A&quot; &lt;')
  })

  test.each([
    ['không phải SVG', '<div>xin chào</div>'],
    ['thiếu viewBox', '<svg><path d="M0 0"/></svg>'],
    ['không còn nét vẽ', '<svg viewBox="0 0 1 1"><script>1</script></svg>'],
    ['chuỗi rỗng', ''],
  ])('%s → undefined', (_name, raw) => {
    expect(sanitizeSvg(raw)).toBeUndefined()
  })

  test('mọi hình mẫu đi qua mà không mất nét vẽ hay chữ', () => {
    const count = (svg: string) => (svg.match(/<(path|line|polygon|circle|text)\b/g) ?? []).length
    const { figures } = loadMockData()
    expect(figures.length).toBeGreaterThan(0)
    for (const figure of figures) {
      const clean = sanitizeSvg(figure.svg, figure.alt)
      expect(clean, figure.id).toBeDefined()
      expect(count(clean ?? ''), figure.id).toBe(count(figure.svg))
    }
  })
})
