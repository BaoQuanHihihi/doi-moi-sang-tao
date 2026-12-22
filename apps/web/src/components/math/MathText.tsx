import 'katex/dist/katex.min.css'
import { cn } from 'cn'
import katex from 'katex'
import { type MathSegment, splitMath } from './splitMath'

/** Chặn macro tự gọi lại và kích thước quá lớn trong công thức do AI hoặc người dùng viết. */
const MAX_EXPAND = 200
const MAX_SIZE_EM = 20

function Formula({ tex, display }: { tex: string; display: boolean }) {
  const html = katex.renderToString(tex, {
    displayMode: display,
    // Công thức sai cú pháp hiện nguyên văn màu đỏ thay vì làm hỏng cả trang.
    throwOnError: false,
    errorColor: 'var(--pen-red)',
    // Không cho \href, \includegraphics, \htmlClass…
    trust: false,
    strict: 'ignore',
    maxExpand: MAX_EXPAND,
    maxSize: MAX_SIZE_EM,
  })
  return (
    <span
      className={display ? 'block max-w-full overflow-x-auto overflow-y-hidden py-1' : undefined}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML do KaTeX sinh với trust: false, mọi chữ đầu vào đã được thoát
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

function renderSegment(segment: MathSegment, key: number) {
  if (segment.type === 'math') {
    return <Formula key={key} tex={segment.value} display={segment.display} />
  }
  if (segment.type === 'bold') return <strong key={key}>{segment.value}</strong>
  return <span key={key}>{segment.value}</span>
}

/** Hiển thị nội dung có công thức `$…$`, `$$…$$` và chữ đậm `**…**`; giữ nguyên chỗ xuống dòng. */
export function MathText({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn('whitespace-pre-line', className)}>
      {splitMath(children).map(renderSegment)}
    </span>
  )
}
