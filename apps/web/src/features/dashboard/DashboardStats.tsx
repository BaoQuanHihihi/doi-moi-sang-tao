import type { Dashboard } from '@dvs/shared'
import { StatCard, StatStrip } from '@/components/StatCard'

const SECONDS_PER_MINUTE = 60

/** 72 giây → "1:12"; đơn vị ghi cạnh số. */
function clockOf(seconds: number): string {
  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${rest}`
}

export function DashboardStats({ stats }: { stats: Dashboard['stats'] }) {
  const { averageGradingSec } = stats
  return (
    <StatStrip>
      <StatCard label="Học sinh đang dạy" value={stats.studentCount} />
      <StatCard label="Đề soạn tuần này" value={stats.examsThisWeek} />
      <StatCard
        label="Thời gian chấm trung bình"
        value={averageGradingSec === null ? 'Chưa có' : clockOf(averageGradingSec)}
        note={averageGradingSec === null ? undefined : 'phút'}
      />
      <StatCard label="Kỹ năng lấp được trong 30 ngày" value={stats.skillsFilled30Days} />
    </StatStrip>
  )
}
