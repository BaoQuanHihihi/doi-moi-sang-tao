/** Lời chữ của phiếu liên lạc, viết cho phụ huynh (logic thuần). */
import type { PublicReport } from '@dvs/shared'
import { formatFullDate, formatShortDate } from '@/lib/format'
import type { OpenGraph } from '@/lib/openGraph'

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

export interface SkillCluster {
  key: 'secured' | 'practicing' | 'review'
  count: number
  label: string
}

/** Mọi kỹ năng đã kiểm tra tới cuối kỳ, gộp Đã lấp và Vững; nhóm trống thì bỏ. */
export function clustersOf({ skillCounts }: PublicReport): SkillCluster[] {
  const clusters: SkillCluster[] = [
    { key: 'secured', count: skillCounts.filled + skillCounts.solid, label: 'đã chắc' },
    { key: 'practicing', count: skillCounts.filling, label: 'đang luyện' },
    { key: 'review', count: skillCounts.gap, label: 'cần ôn thêm' },
  ]
  return clusters.filter(({ count }) => count > 0)
}

export const titleOf = (report: PublicReport): string =>
  `Phiếu liên lạc môn Toán của ${report.displayName}`

export function openGraphOf(report: PublicReport): OpenGraph {
  const accuracy = accuracyOf(report)
  const trend = accuracy ? `, tỉ lệ đúng từ ${accuracy.start}% đến ${accuracy.end}%` : ''
  return {
    title: titleOf(report),
    description: `${report.examCount} đề đã chấm trong kỳ${trend}. Mở để xem lời nhắn của gia sư.`,
  }
}

const YEAR = /\d+$/

/** "22/11 đến 20/12/2026"; khác năm thì ghi năm ở cả hai đầu. */
export function periodText({ periodStart, periodEnd }: PublicReport): string {
  const [start, end] = [formatFullDate(periodStart), formatFullDate(periodEnd)]
  const isSameYear = YEAR.exec(start)?.[0] === YEAR.exec(end)?.[0]
  return `${isSameYear ? formatShortDate(periodStart) : start} đến ${end}`
}
