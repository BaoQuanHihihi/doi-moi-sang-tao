import { cn } from 'cn'

const DEFAULT_WIDTH = 300

const attribute = (svg: string, pattern: RegExp) => pattern.exec(svg)?.[1]

/**
 * Hình minh họa SVG. Hiện qua thẻ `img`: trình duyệt không chạy mã và không tải gì từ trong hình,
 * thêm một lớp chặn ngoài phần làm sạch ở máy chủ.
 */
export function Figure({ svg, className }: { svg: string; className?: string }) {
  const viewBox = attribute(svg, /viewBox="([^"]+)"/)
  const width = Number(viewBox?.trim().split(/[\s,]+/)[2]) || DEFAULT_WIDTH
  const label = attribute(svg, /aria-label="([^"]*)"/)
  return (
    <img
      src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
      alt={label ? `Hình vẽ: ${label}` : 'Hình vẽ minh họa'}
      style={{ width }}
      className={cn('mx-auto my-2 block h-auto max-w-full', className)}
    />
  )
}
