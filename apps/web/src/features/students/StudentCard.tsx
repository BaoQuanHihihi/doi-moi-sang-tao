import type { StudentSummary } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { TriangleAlert } from 'lucide-react'
import { Sparkline } from '@/components/Sparkline'
import { StudentAvatar } from '@/components/StudentAvatar'
import { formatPercent } from '@/lib/format'
import { StudentMenu } from './StudentMenu'

function AccuracyStrip({ values }: { values: readonly number[] }) {
  const last = values.at(-1)
  if (last === undefined) {
    return <p className="text-sm text-ink-soft">Chưa có đề nào được chấm</p>
  }
  return (
    <>
      <p>
        <span className="block text-2xl font-bold tabular-nums">{formatPercent(last)}</span>
        <span className="block text-xs text-ink-soft">đúng ở đề gần nhất</span>
      </p>
      <Sparkline
        values={values}
        label={`Tỉ lệ đúng qua ${values.length} đề: ${values.map(formatPercent).join(', ')}`}
      />
    </>
  )
}

/** Một cuốn vở trong chồng vở của gia sư: nhãn tên ở trên, dải ô li ghi kết quả ở giữa. */
export function StudentCard({
  student,
  accuracies,
}: {
  student: StudentSummary
  accuracies: readonly number[]
}) {
  const isArchived = student.archivedAt !== null
  return (
    <li
      className={cn(
        'relative flex flex-col rounded-sheet border border-rule bg-sheet shadow-sheet transition-colors hover:border-rule-strong has-[a:focus-visible]:outline-[2.5px] has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-pen-blue',
        isArchived && 'border-dashed bg-transparent shadow-none',
      )}
    >
      <div className="flex items-center gap-3 py-3 pr-2 pl-4">
        <StudentAvatar name={student.name} color={student.avatarColor} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-bold">
            {/* Cả thẻ là vùng bấm; menu nằm trên lớp này. */}
            <Link
              to="/hoc-sinh/$id"
              params={{ id: student.id }}
              className="outline-none after:absolute after:inset-0"
            >
              {student.name}
            </Link>
          </h2>
          <p className="text-sm text-ink-soft">Lớp {student.grade}</p>
        </div>
        <StudentMenu student={student} className="relative z-10" />
      </div>
      <div className="flex min-h-21 items-center justify-between gap-4 border-y border-rule bg-grid-paper px-4 py-2">
        <AccuracyStrip values={accuracies} />
      </div>
      <div className="flex min-h-12 items-center justify-between gap-3 px-4 text-sm">
        <span className="text-ink-soft">
          {student.examCount === 0 ? 'Chưa có đề' : `${student.examCount} đề`}
        </span>
        {student.needsAttention && (
          <span className="inline-flex h-7 items-center gap-1.5 rounded-sm bg-gap-wash px-2 text-xs font-bold text-gap">
            <TriangleAlert className="size-3.5" aria-hidden />
            Cần chú ý
          </span>
        )}
        {isArchived && <span className="text-xs font-semibold text-ink-soft">Đã lưu trữ</span>}
      </div>
    </li>
  )
}
