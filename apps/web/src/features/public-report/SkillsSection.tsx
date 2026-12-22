import type { PublicReport, SkillRef } from '@dvs/shared'
import { cn } from 'cn'
import type { ReactNode } from 'react'
import { GradeMark } from '@/components/GradeMark'
import { StatusStamp } from '@/components/skills/StatusStamp'
import { formatShortDate } from '@/lib/format'
import { clustersOf, type SkillCluster } from './describe'

const SQUARES: Readonly<Record<SkillCluster['key'], string>> = {
  secured: 'border-mastered bg-mastered text-on-mastered',
  practicing: 'border-filling border-dotted bg-filling-wash',
  review: 'border-gap bg-gap-wash',
}

function Square({ kind }: { kind: SkillCluster['key'] }) {
  return (
    <span className={cn('grid size-7 place-items-center rounded-sm border-2', SQUARES[kind])}>
      {kind === 'secured' && (
        <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden>
          <path
            d="m4 10.5 4 4.5L16.5 5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  )
}

/** Mỗi kỹ năng đã kiểm tra là một ô; nhãn nằm ngay dưới từng cụm nên không cần chú giải. */
function SkillSquares({ report }: { report: PublicReport }) {
  const clusters = clustersOf(report)
  const total = clusters.reduce((sum, { count }) => sum + count, 0)
  if (total === 0) return null
  return (
    <div>
      <p>
        Tính đến {formatShortDate(report.periodEnd)}, {report.displayName} đã được kiểm tra{' '}
        <strong className="font-bold">{total} kỹ năng</strong>:
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-4">
        {clusters.map(({ key, count, label }) => (
          <li key={key}>
            <span aria-hidden className="flex flex-wrap gap-1">
              {Array.from({ length: count }, (_, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: các ô giống hệt nhau
                <Square key={index} kind={key} />
              ))}
            </span>
            <span className="mt-1 block text-sm">
              <strong className="font-bold tabular-nums">{count}</strong> {label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SkillList({
  title,
  skills,
  marker,
}: {
  title: string
  skills: readonly SkillRef[]
  marker: ReactNode
}) {
  if (skills.length === 0) return null
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      <ul className="mt-2 grid gap-2">
        {skills.map((skill) => (
          <li key={skill.skillId} className="flex gap-2.5 text-pretty">
            {marker}
            {skill.title}
          </li>
        ))}
      </ul>
    </div>
  )
}

const Dot = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={cn('mt-[0.4375rem] size-3 shrink-0 rounded-[3px] border-2', className)}
  />
)

/** Các kỹ năng của em: đã lấp trong kỳ (đóng mộc xanh), đang luyện, cần ôn thêm. */
export function SkillsSection({ report }: { report: PublicReport }) {
  const { filledSkills, practicingSkills, gapSkills } = report
  return (
    <section aria-labelledby="ky-nang">
      <h2 id="ky-nang" className="mb-3 text-xl font-bold">
        Các kỹ năng Toán
      </h2>
      <SkillSquares report={report} />
      {filledSkills.length > 0 && (
        <div className="relative mt-7 rounded-sheet border-[1.5px] border-filled px-4 pt-4 pb-5 sm:px-5">
          <StatusStamp
            status="filled"
            size="lg"
            className="stamp-press absolute -top-6 right-3 sm:-top-5 sm:right-4 -rotate-6 bg-sheet [--sweep-delay:900ms]"
          />
          <h3 className="pr-24 font-bold">Mới chắc trong kỳ này</h3>
          <ul className="mt-3 grid gap-2.5">
            {filledSkills.map((skill) => (
              <li key={skill.skillId} className="flex gap-2.5 font-medium text-pretty">
                <GradeMark status="correct" decorative className="mt-0.5 size-5.5" />
                {skill.title}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-7 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        <SkillList
          title="Đang luyện"
          skills={practicingSkills}
          marker={<Dot className="border-filling border-dotted bg-filling-wash" />}
        />
        <SkillList
          title="Cần ôn thêm"
          skills={gapSkills}
          marker={<Dot className="border-gap bg-gap-wash" />}
        />
      </div>
    </section>
  )
}
