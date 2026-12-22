import type { SkillStatus } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { PencilLine } from 'lucide-react'
import type { RefObject } from 'react'
import { GradeMark } from '@/components/GradeMark'
import { MathText } from '@/components/math/MathText'
import { StatusStamp } from '@/components/skills/StatusStamp'
import { Button } from '@/components/ui/button'
import { Drawer } from '@/components/ui/drawer'
import { formatShortDate } from '@/lib/format'
import { type ErrorLabels, useErrorLabels } from '@/lib/useErrorLabels'
import { examOutcomes, type MapAttempt, type MapSkill, type MapTopic } from './model'

/** Vì sao kỹ năng mang dấu này, nói bằng đúng quy tắc F09. */
function reasonOf({ status, history }: MapSkill): string {
  switch (status) {
    case 'untested':
      return 'Chưa có câu nào thuộc kỹ năng này được chấm.'
    case 'gap':
      return 'Đề gần nhất có kỹ năng này, em chưa làm đúng.'
    case 'filling':
      return examOutcomes(history).every((outcome) => outcome === 'correct')
        ? 'Em mới làm đúng ở một đề. Đúng thêm một đề nữa là vững.'
        : 'Đề gần nhất em làm đúng, trước đó từng sai. Đúng thêm một đề nữa là đã lấp.'
    case 'filled':
      return 'Trước đây em từng sai, nhưng đã đúng ít nhất hai đề liên tiếp gần đây.'
    case 'solid':
      return 'Em làm đúng ở mọi đề có kỹ năng này, từ hai đề trở lên.'
  }
}

function AttemptRow({ attempt, labels }: { attempt: MapAttempt; labels: ErrorLabels }) {
  const cause = attempt.errorId ? labels.get(attempt.errorId) : undefined
  // Chạm chip khi chấm thì ghi chú trùng nhãn lỗi: chỉ hiện một lần.
  const note = attempt.note === cause ? undefined : attempt.note
  return (
    <li className="grid grid-cols-[4.75rem_minmax(0,1fr)]">
      <div className="flex flex-col items-end gap-0.5 border-r border-margin-red py-3.5 pr-3">
        <time
          dateTime={new Date(attempt.gradedAt).toISOString()}
          className="text-sm font-medium text-ink-soft tabular-nums"
        >
          {formatShortDate(attempt.gradedAt)}
        </time>
        <GradeMark status={attempt.status} className="size-7" />
      </div>
      <div className="py-3.5 pr-5 pl-4">
        <Link
          to="/de/$id/ket-qua"
          params={{ id: attempt.examId }}
          className="font-semibold text-pretty underline-offset-4 hover:underline"
        >
          {attempt.examTitle}
        </Link>
        {cause && (
          <p className="mt-0.5 text-sm text-pretty">
            <span className="text-ink-soft">Lỗi:</span> <MathText>{cause}</MathText>
          </p>
        )}
        {note && (
          <p className="mt-0.5 font-remark text-pretty text-pen-red">
            <MathText>{note}</MathText>
          </p>
        )}
      </div>
    </li>
  )
}

interface SkillDrawerProps {
  /** Kỹ năng đang xem; vẫn giữ khi ngăn kéo đang trượt ra để nội dung không biến mất giữa chừng. */
  selection: { skill: MapSkill; topic: MapTopic } | null
  open: boolean
  onClose: () => void
  returnFocusRef: RefObject<HTMLElement | null>
  studentId: string
  /** Trạng thái trước đề gần nhất, nếu đề đó vừa làm đổi. */
  change: { from: SkillStatus; gradedAt: number } | undefined
}

/** Ngăn bên: vì sao có dấu mộc này, từng lần làm, và luyện riêng kỹ năng. */
export function SkillDrawer({
  selection,
  open,
  onClose,
  returnFocusRef,
  studentId,
  change,
}: SkillDrawerProps) {
  const labels = useErrorLabels(
    selection?.skill.history.some((attempt) => attempt.errorId) ? [selection.topic.topicId] : [],
  )
  if (!selection) return null
  const { skill, topic } = selection
  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={skill.title}
      description={`${topic.title}, lớp ${topic.grade}`}
      returnFocusRef={returnFocusRef}
      dismissOnOutsideClick
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex items-center gap-5 border-b border-rule px-5 py-5">
          <StatusStamp status={skill.status} size="lg" className="shrink-0" />
          <div className="text-sm text-pretty">
            <p>{reasonOf(skill)}</p>
            {change && change.from !== 'untested' && (
              <p className="mt-1 flex flex-wrap items-center gap-2 text-ink-soft">
                Trước đề chấm {formatShortDate(change.gradedAt)}:
                <StatusStamp status={change.from} tilted={false} />
              </p>
            )}
          </div>
        </div>
        {skill.history.length > 0 && (
          <>
            <h3 className="px-5 pt-5 pb-2 text-sm font-semibold">Các lần làm, mới nhất trước</h3>
            <ul className="divide-y divide-rule border-y border-rule">
              {skill.history.toReversed().map((attempt, index) => (
                <AttemptRow
                  key={attempt.questionId ?? `${attempt.examId}-${index}`}
                  attempt={attempt}
                  labels={labels}
                />
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="border-t border-rule p-5">
        <Button asChild className="w-full">
          <Link
            to="/hoc-sinh/$id/soan-de"
            params={{ id: studentId }}
            search={{ skills: skill.skillId }}
          >
            <PencilLine aria-hidden />
            Luyện kỹ năng này
          </Link>
        </Button>
      </div>
    </Drawer>
  )
}
