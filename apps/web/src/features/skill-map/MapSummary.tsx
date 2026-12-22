import type { Grade, SkillMap, SkillStatus } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { PencilLine } from 'lucide-react'
import { StatusStamp } from '@/components/skills/StatusStamp'
import { Button } from '@/components/ui/button'
import { formatShortDate } from '@/lib/format'
import { rankGaps, selectGaps } from '../students/insights'
import type { LatestChange } from './model'

const COUNTED: readonly SkillStatus[] = ['gap', 'filling', 'filled', 'solid']

interface MapSummaryProps {
  map: SkillMap
  studentId: string
  studentGrade: Grade
  change: LatestChange | null
}

function GapExam({ map, studentId, studentGrade }: Omit<MapSummaryProps, 'change'>) {
  const gaps = rankGaps(map)
  if (gaps.length === 0) {
    const isNew = map.summary.tested === 0
    return (
      <div className="lg:text-right">
        <Button asChild className="max-sm:w-full">
          <Link to="/hoc-sinh/$id/soan-de" params={{ id: studentId }}>
            <PencilLine aria-hidden />
            {isNew ? 'Soạn đề đầu vào' : 'Soạn đề mới'}
          </Link>
        </Button>
        {!isNew && <p className="mt-2 text-sm text-ink-soft">Không còn kỹ năng nào đang hổng.</p>}
      </div>
    )
  }
  const { skillIds, grade, otherCount } = selectGaps(gaps, studentGrade)
  return (
    <div className="lg:text-right">
      <Button asChild className="max-sm:w-full">
        <Link
          to="/hoc-sinh/$id/soan-de"
          params={{ id: studentId }}
          search={{ skills: skillIds.join(',') }}
        >
          <PencilLine aria-hidden />
          Soạn đề lấp lỗ hổng
        </Link>
      </Button>
      <p className="mt-2 text-sm text-pretty text-ink-soft">
        {otherCount > 0
          ? `Chọn sẵn ${skillIds.length} kỹ năng lớp ${grade}. Còn ${otherCount} kỹ năng lớp khác, cần soạn đề riêng.`
          : `Chọn sẵn ${skillIds.length} kỹ năng đang hổng.`}
      </p>
    </div>
  )
}

/** Dòng tóm tắt: mỗi số đứng cạnh đúng dấu mộc dùng trên bản đồ, nên không cần chú giải. */
export function MapSummary({ map, studentId, studentGrade, change }: MapSummaryProps) {
  const { tested, counts } = map.summary
  const total = tested + counts.untested
  const changed = change?.previous.size ?? 0
  return (
    <div className="flex flex-col gap-x-8 gap-y-5 p-5 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <p className="text-lg">
          <strong className="font-bold tabular-nums">{tested}</strong> kỹ năng đã kiểm tra
          <span className="text-ink-soft"> trên {total}</span>
        </p>
        {tested > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-3">
            {COUNTED.map((status) => (
              <li key={status} className="flex items-center gap-2.5">
                <span className="text-2xl font-bold tabular-nums">{counts[status]}</span>
                <StatusStamp status={status} />
              </li>
            ))}
          </ul>
        )}
        {change && (
          <p className="mt-3 text-sm text-ink-soft">
            {changed > 0
              ? `Đề chấm ngày ${formatShortDate(change.gradedAt)} làm đổi trạng thái ${changed} kỹ năng.`
              : `Đề chấm ngày ${formatShortDate(change.gradedAt)} không làm đổi trạng thái kỹ năng nào.`}
          </p>
        )}
      </div>
      <GapExam map={map} studentId={studentId} studentGrade={studentGrade} />
    </div>
  )
}
