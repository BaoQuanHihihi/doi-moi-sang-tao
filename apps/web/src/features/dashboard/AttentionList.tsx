import type { AttentionReason, Dashboard } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { Sheet } from '@/components/Sheet'
import { StudentAvatar } from '@/components/StudentAvatar'
import { Button } from '@/components/ui/button'
import { formatDaysAgo } from '@/lib/format'

type AttentionItem = Dashboard['attention'][number]

const REASON_TEXT: Readonly<Record<AttentionReason, string>> = {
  too_hard: 'Đề gần nhất quá khó với em',
  low_accuracy: 'Đề gần nhất đúng dưới 40%',
  inactive: 'Hơn 14 ngày chưa có đề mới',
}

function AttentionRow({ item: { student, reasons, lastExamAt } }: { item: AttentionItem }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
      <StudentAvatar name={student.name} color={student.avatarColor} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <Link
            to="/hoc-sinh/$id"
            params={{ id: student.id }}
            className="font-semibold underline-offset-4 hover:underline"
          >
            {student.name}
          </Link>
          <span className="text-sm text-ink-soft">Lớp {student.grade}</span>
        </p>
        <p className="text-sm font-medium text-gap">
          {reasons.map((reason) => REASON_TEXT[reason]).join('. ')}.
        </p>
        <p className="text-sm text-ink-soft">
          {lastExamAt === null
            ? 'Chưa có đề nào.'
            : `Soạn đề gần nhất ${formatDaysAgo(lastExamAt)}.`}
        </p>
      </div>
      <Button asChild variant="outline" size="sm" className="max-sm:w-full">
        <Link
          to="/hoc-sinh/$id/soan-de"
          params={{ id: student.id }}
          aria-label={`Soạn đề cho ${student.name}`}
        >
          Soạn đề
        </Link>
      </Button>
    </li>
  )
}

export function AttentionList({ items }: { items: readonly AttentionItem[] }) {
  return (
    <Sheet
      title="Cần chú ý"
      aside={items.length > 0 && <span className="text-sm text-ink-soft">{items.length} em</span>}
    >
      {items.length === 0 ? (
        <EmptyState
          illustration="done"
          title="Các em đều đang ổn"
          description="Em nào có đề quá khó, đúng dưới 40% hoặc 14 ngày chưa có đề mới sẽ hiện ở đây."
        />
      ) : (
        <ul className="divide-y divide-rule">
          {items.map((item) => (
            <AttentionRow key={item.student.id} item={item} />
          ))}
        </ul>
      )}
    </Sheet>
  )
}
