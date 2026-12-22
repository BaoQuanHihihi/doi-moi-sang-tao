import { useQuery } from '@tanstack/react-query'
import { studentQuery } from '@/lib/queries'
import { DESKTOP_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import { LatestAnalysis } from './LatestAnalysis'
import { NotesSheet } from './NotesSheet'
import { ProgressSheet } from './ProgressSheet'
import { TopGaps } from './TopGaps'

/**
 * Tab Tổng quan của một em. Điện thoại: lỗ hổng trước, rồi phân tích, tiến độ, ghi chú.
 * Đổi chỗ trong cây thay vì dùng CSS `order`, để phím Tab và trình đọc màn hình đi đúng thứ tự đang thấy.
 * `NotesSheet` luôn ở cùng một chỗ trong cây nên xoay máy không làm mất chữ đang gõ.
 */
export function OverviewTab({ studentId }: { studentId: string }) {
  const { data: student } = useQuery(studentQuery(studentId))
  const isWide = useMediaQuery(DESKTOP_QUERY)
  const gaps = <TopGaps studentId={studentId} />
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
      <div className="grid gap-6">
        {!isWide && gaps}
        <LatestAnalysis studentId={studentId} />
        <ProgressSheet studentId={studentId} />
      </div>
      <div className="grid gap-6">
        {isWide && gaps}
        {student && <NotesSheet student={student} />}
      </div>
    </div>
  )
}
