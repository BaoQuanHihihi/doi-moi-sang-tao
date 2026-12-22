/**
 * Làm sạch SVG do AI sinh (F05, P2): chỉ giữ thẻ và thuộc tính trong danh sách trắng, rồi dựng lại mã.
 * Không cho script, sự kiện `on*`, `style`, liên kết, ảnh nhúng, `foreignObject` hay địa chỉ bên ngoài.
 */
import sanitizeHtml from 'sanitize-html'

const SHAPE_TAGS = ['path', 'line', 'polyline', 'polygon', 'circle', 'ellipse', 'rect']
const TAGS = [
  'svg',
  'g',
  'defs',
  'marker',
  'clipPath',
  'title',
  'desc',
  'text',
  'tspan',
  ...SHAPE_TAGS,
]
const ATTRIBUTES = [
  ...['xmlns', 'viewBox', 'width', 'height', 'role', 'aria-label', 'id', 'transform'],
  ...['x', 'y', 'x1', 'y1', 'x2', 'y2', 'dx', 'dy', 'cx', 'cy', 'r', 'rx', 'ry', 'd', 'points'],
  ...['fill', 'fill-opacity', 'fill-rule', 'opacity', 'clip-path'],
  ...['stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin'],
  ...['stroke-opacity', 'marker-start', 'marker-mid', 'marker-end'],
  ...['markerWidth', 'markerHeight', 'markerUnits', 'refX', 'refY', 'orient'],
  ...['font-size', 'font-family', 'font-style', 'font-weight'],
  ...['text-anchor', 'dominant-baseline', 'alignment-baseline'],
]
/** Bỏ cả nội dung bên trong các thẻ này, không chỉ bỏ thẻ. */
const DROP_WITH_CONTENT = ['script', 'style', 'foreignObject', 'iframe', 'textarea', 'option']

/** `url(...)` chỉ được trỏ tới phần tử trong chính hình (`url(#id)`). */
const UNSAFE_VALUE = /url\s*\(\s*(?!['"]?#)|javascript:|data:|expression\s*\(|\\/i
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'
const VALID_ROOT = /^<svg\b[^>]*\bviewBox="[\d\s.,-]+"[^>]*>[\s\S]*<\/svg>$/

function safeAttributes(attributes: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(attributes).filter(([, v]) => !UNSAFE_VALUE.test(v)))
}

/**
 * Trả về SVG an toàn, hoặc `undefined` nếu sau khi làm sạch không còn là một hình hợp lệ
 * (thiếu `<svg viewBox>` hoặc không còn nét vẽ nào). `alt` thành `aria-label` khi hình chưa có.
 */
export function sanitizeSvg(raw: string, alt?: string): string | undefined {
  const clean = sanitizeHtml(raw, {
    allowedTags: TAGS,
    allowedAttributes: { '*': ATTRIBUTES },
    nonTextTags: DROP_WITH_CONTENT,
    parser: { xmlMode: true, lowerCaseTags: false, lowerCaseAttributeNames: false },
    selfClosing: [...SHAPE_TAGS],
    transformTags: {
      '*': (tagName, attributes) => ({ tagName, attribs: safeAttributes(attributes) }),
      svg: (tagName, attributes) => ({
        tagName,
        attribs: {
          ...safeAttributes(attributes),
          xmlns: SVG_NAMESPACE,
          role: 'img',
          ...(attributes['aria-label'] || !alt ? {} : { 'aria-label': alt }),
        },
      }),
    },
  }).trim()
  const hasShape = SHAPE_TAGS.some((tag) => clean.includes(`<${tag} `))
  return VALID_ROOT.test(clean) && hasShape ? clean : undefined
}
