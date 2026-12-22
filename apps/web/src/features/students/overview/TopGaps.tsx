import type { Grade } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { PencilLine } from 'lucide-react'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { gradeOfSkills, skillsOfGrade } from '@/features/compose/draft'
import { formatShortDate } from '@/lib/format'
import { skillMapQuery, studentQuery } from '@/lib/queries'
import { rankGaps, type SkillGap } from '../insights'

const GAPS_SHOWN = 3

function GapRow({ gap }: { gap: SkillGap }) {
  return (
    <li className="px-5 py-3.5">
      <p className="font-semibold text-pretty">{gap.title}</p>
      <p className="text-sm text-pretty text-ink-soft">{gap.topicTitle}</p>
      <p className="text-sm font-medium text-gap">
        Chưa đúng {gap.missed}/{gap.attempts} lần làm, gần nhất {formatShortDate(gap.lastAt)}
      </p>
    </li>
  )
}

interface GapListProps {
  gaps: readonly SkillGap[]
  studentId: string
  studentGrade: Grade
}

function GapList({ gaps, studentId, studentGrade }: GapListProps) {
  // Một đề chỉ lấy nội dung của một lớp: chọn lớp em hổng nhiều nhất và nói rõ phần còn lại.
  const gapIds = gaps.map((gap) => gap.skillId)
  const grade = gradeOfSkills(gapIds, studentGrade)
  const selectedIds = skillsOfGrade(gapIds, grade)
  const otherCount = gapIds.length - selectedIds.length
  return (
    <>
      <ul className="divide-y divide-rule">
        {gaps.slice(0, GAPS_SHOWN).map((gap) => (
          <GapRow key={gap.skillId} gap={gap} />
        ))}
      </ul>
      <div className="grid gap-2 border-t border-rule p-5">
        <Button asChild>
          <Link
            to="/hoc-sinh/$id/soan-de"
            params={{ id: studentId }}
            search={{ skills: selectedIds.join(',') }}
          >
            <PencilLine aria-hidden />
            Soạn đề lấp lỗ hổng
          </Link>
        </Button>
        {otherCount > 0 ? (
          <p className="text-center text-sm text-pretty text-ink-soft">
            Chọn sẵn {selectedIds.length} kỹ năng lớp {grade}. Còn {otherCount} kỹ năng lớp khác,
            cần soạn đề riêng.
          </p>
        ) : (
          gaps.length > GAPS_SHOWN && (
            <p className="text-center text-sm text-ink-soft">
              Chọn sẵn cả {gaps.length} kỹ năng đang hổng.
            </p>
          )
        )}
      </div>
    </>
  )
}

/** Ba kỹ năng hổng nhất và lối tắt soạn đề nhắm vào mọi kỹ năng đang hổng (F09). */
export function TopGaps({ studentId }: { studentId: string }) {
  const { data, error, isPending, isFetching, refetch } = useQuery(skillMapQuery(studentId))
  const student = useQuery(studentQuery(studentId))
  const gaps = data ? rankGaps(data) : []
  return (
    <Sheet title="Kỹ năng hổng nhất">
      {isPending || student.isPending ? (
        <div className="grid gap-4 p-5">
          <span role="status" className="sr-only">
            Đang tải kỹ năng hổng nhất
          </span>
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      ) : !data || !student.data ? (
        <ErrorState
          error={error ?? student.error}
          title="Chưa tải được bản đồ lỗ hổng"
          onRetry={() => {
            void refetch()
            void student.refetch()
          }}
          retrying={isFetching || student.isFetching}
        />
      ) : gaps.length > 0 ? (
        <GapList gaps={gaps} studentId={studentId} studentGrade={student.data.grade} />
      ) : (
        <div className="p-5">
          <p className="text-pretty">
            {data.summary.tested === 0
              ? 'Chưa kiểm tra kỹ năng nào. Đề đầu vào sẽ cho biết em hổng chỗ nào.'
              : 'Em không còn kỹ năng nào đang hổng.'}
          </p>
          <Button asChild className="mt-4 w-full">
            <Link to="/hoc-sinh/$id/soan-de" params={{ id: studentId }}>
              <PencilLine aria-hidden />
              {data.summary.tested === 0 ? 'Soạn đề đầu vào' : 'Soạn đề mới'}
            </Link>
          </Button>
        </div>
      )}
    </Sheet>
  )
}
