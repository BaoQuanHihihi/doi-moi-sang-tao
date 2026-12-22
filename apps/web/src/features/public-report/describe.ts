/** Lời chữ của phiếu liên lạc, viết cho phụ huynh (logic thuần). */
import type { PublicReport } from '@dvs/shared'
import { formatFullDate, formatShortDate } from '@/lib/format'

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

const YEAR = /\d+$/

/** "22/11 đến 20/12/2026"; khác năm thì ghi năm ở cả hai đầu. */
export function periodText({ periodStart, periodEnd }: PublicReport): string {
  const [start, end] = [formatFullDate(periodStart), formatFullDate(periodEnd)]
  const isSameYear = YEAR.exec(start)?.[0] === YEAR.exec(end)?.[0]
  return `${isSameYear ? formatShortDate(periodStart) : start} đến ${end}`
}
