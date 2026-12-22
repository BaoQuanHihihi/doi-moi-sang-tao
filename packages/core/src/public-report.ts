/**
 * Số liệu và lời chữ ngắn của phiếu liên lạc công khai. Dùng ở web (trang phụ huynh) và ở API
 * (thẻ xem trước liên kết, vì Zalo không chạy JavaScript).
 */
import type { PublicReport } from '@dvs/shared'

export type Trend = 'up' | 'flat' | 'down'

export interface Accuracy {
  start: number
  end: number
  trend: Trend
}

/** So theo số phần trăm đã làm tròn, để mũi tên không trái với hai con số đang hiện. */
export function accuracyOf(report: PublicReport): Accuracy | null {
  if (report.accuracyStart === null || report.accuracyEnd === null) return null
  const start = Math.round(report.accuracyStart * 100)
  const end = Math.round(report.accuracyEnd * 100)
  const trend = end > start ? 'up' : end < start ? 'down' : 'flat'
  return { start, end, trend }
}

export const publicReportTitle = (report: PublicReport): string =>
  `Phiếu liên lạc môn Toán của ${report.displayName}`

export function publicReportPreview(report: PublicReport): { title: string; description: string } {
  const accuracy = accuracyOf(report)
  const trend = accuracy ? `, tỉ lệ đúng từ ${accuracy.start}% đến ${accuracy.end}%` : ''
  return {
    title: publicReportTitle(report),
    description: `${report.examCount} đề đã chấm trong kỳ${trend}. Mở để xem lời nhắn của gia sư.`,
  }
}
