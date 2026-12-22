import { useQuery } from '@tanstack/react-query'
import { studentQuery } from '@/lib/queries'
import { LatestAnalysis } from './LatestAnalysis'
import { NotesSheet } from './NotesSheet'
import { ProgressSheet } from './ProgressSheet'
import { TopGaps } from './TopGaps'

/** Tab Tổng quan của một em. Điện thoại: lỗ hổng trước, rồi phân tích, tiến độ, ghi chú. */
export function OverviewTab({ studentId }: { studentId: string }) {
  const { data: student } = useQuery(studentQuery(studentId))
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
      <div className="contents lg:grid lg:gap-6">
        <div className="max-lg:order-2">
          <LatestAnalysis studentId={studentId} />
        </div>
        <div className="max-lg:order-3">
          <ProgressSheet studentId={studentId} />
        </div>
      </div>
      <div className="contents lg:grid lg:gap-6">
        <div className="max-lg:order-1">
          <TopGaps studentId={studentId} />
        </div>
        <div className="max-lg:order-4">{student && <NotesSheet student={student} />}</div>
      </div>
    </div>
  )
}
