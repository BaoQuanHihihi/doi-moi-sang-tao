import { RESULT_STATUS_LABELS, type SkillStatus } from '@dvs/shared'
import { cn } from 'cn'
import type { CSSProperties } from 'react'
import { GradeMark } from '@/components/GradeMark'
import { StatusStamp } from '@/components/skills/StatusStamp'
import { examOutcomes, type MapSkill } from './model'

/** Màu dạ quang của từng trạng thái; ô chưa kiểm tra để trống, thấy nguyên giấy ô li. */
const WASHES: Readonly<Record<SkillStatus, string>> = {
  untested: '',
  gap: 'bg-gap-wash',
  filling: 'bg-filling-wash',
  // Đậm dần tới "Vững", để đứng xa vẫn tách được với xanh ngọc của "Đang lấp".
  filled: 'bg-[color-mix(in_srgb,var(--leaf)_22%,var(--sheet))]',
  solid: 'bg-[color-mix(in_srgb,var(--leaf)_40%,var(--sheet))]',
}

/** Mép nét tô không thẳng, như tô tay trong ô. */
const HAND_COLOURED = 'absolute inset-1 rounded-[9px_3px_11px_4px/3px_10px_4px_9px]'

const MARKS_SHOWN = 4

export interface CellChange {
  from: SkillStatus
  /** Đề đã làm đổi trạng thái: đề khác thì tô lại. */
  examId: string
  delayMs: number
}

interface SkillCellProps {
  skill: MapSkill
  change: CellChange | undefined
  onOpen: (trigger: HTMLButtonElement) => void
}

/** Dấu chấm của các đề gần đây, cũ → mới: bằng chứng cho dấu mộc bên cạnh. */
function OutcomeMarks({ skill }: { skill: MapSkill }) {
  const outcomes = examOutcomes(skill.history)
  if (outcomes.length === 0) return null
  const shown = outcomes.slice(-MARKS_SHOWN)
  return (
    <span className="flex">
      <span className="sr-only">
        Các đề đã làm, cũ tới mới:{' '}
        {outcomes.map((outcome) => RESULT_STATUS_LABELS[outcome].toLowerCase()).join(', ')}
      </span>
      {shown.map((outcome, index) => (
        <GradeMark
          // biome-ignore lint/suspicious/noArrayIndexKey: dãy dấu chỉ để nhìn, thứ tự là danh tính
          key={index}
          status={outcome}
          decorative
          className="size-5"
        />
      ))}
    </span>
  )
}

/** Một kỹ năng trên bản đồ: tên, dấu mộc trạng thái, dấu chấm từng đề. Bấm để xem lịch sử. */
export function SkillCell({ skill, change, onOpen }: SkillCellProps) {
  const isTested = skill.status !== 'untested'
  const style = change
    ? ({ '--sweep-delay': `${change.delayMs}ms` } as CSSProperties &
        Record<'--sweep-delay', string>)
    : undefined
  return (
    <button
      type="button"
      onClick={(event) => onOpen(event.currentTarget)}
      style={style}
      className="group relative flex size-full min-h-28 flex-col justify-between gap-3 p-3.5 text-left outline-offset-[-3px]"
    >
      {change && <span aria-hidden className={cn(HAND_COLOURED, WASHES[change.from])} />}
      <span
        // Trạng thái đổi thì dựng lại lớp màu để nét tô chạy từ đầu.
        key={`${skill.status}-${change?.examId}`}
        aria-hidden
        className={cn(HAND_COLOURED, WASHES[skill.status], change && 'marker-sweep')}
      />
      <span
        className={cn(
          'relative text-sm text-pretty underline-offset-4 group-hover:underline',
          isTested ? 'font-semibold' : 'text-ink-soft',
        )}
      >
        {skill.title}
      </span>
      <span className="relative flex flex-wrap items-center justify-between gap-x-1 gap-y-1.5">
        <StatusStamp
          key={`${skill.status}-${change?.examId}`}
          status={skill.status}
          tilted={false}
          className={cn(
            change && 'stamp-press',
            !isTested && 'font-medium',
            skill.status === 'filled' && 'bg-sheet',
          )}
        />
        <OutcomeMarks skill={skill} />
      </span>
    </button>
  )
}
