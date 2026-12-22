import type { ReportSummary, SkillRef, SkillStatus } from '@dvs/shared'
import type { ReactNode } from 'react'
import { Sheet } from '@/components/Sheet'
import { StatusStamp } from '@/components/skills/StatusStamp'
import { formatPercent, formatShortDate } from '@/lib/format'

function Figure({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-5 py-3">
      <dt className="text-sm text-ink-soft">{term}</dt>
      <dd className="text-right font-bold tabular-nums">{children}</dd>
    </div>
  )
}

function SkillGroup({
  status,
  note,
  skills,
}: {
  status: SkillStatus
  note?: string
  skills: readonly SkillRef[]
}) {
  if (skills.length === 0) return null
  return (
    <div className="px-5 py-4">
      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="text-lg font-bold tabular-nums">{skills.length}</span>
        <StatusStamp status={status} tilted={false} />
        {note && <span className="text-sm text-ink-soft">{note}</span>}
      </p>
      <ul className="mt-2 grid gap-1.5 text-sm">
        {skills.map((skill) => (
          <li key={skill.skillId} className="text-pretty">
            {skill.title}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Số liệu tính bằng quy tắc, đặt cạnh tin nhắn để gia sư đối chiếu từng con số (F10). */
export function FiguresSheet({ summary }: { summary: ReportSummary }) {
  const { accuracyStart, accuracyEnd } = summary
  return (
    <Sheet title="Số liệu để đối chiếu">
      <dl className="divide-y divide-rule">
        <Figure term="Khoảng thời gian">
          {formatShortDate(summary.periodStart)} đến {formatShortDate(summary.periodEnd)}
        </Figure>
        <Figure term="Số đề đã chấm">{summary.examCount}</Figure>
        {accuracyStart !== null && accuracyEnd !== null ? (
          <>
            <Figure term="Tỉ lệ đúng ở đề đầu kỳ">{formatPercent(accuracyStart)}</Figure>
            <Figure term="Tỉ lệ đúng ở đề cuối kỳ">{formatPercent(accuracyEnd)}</Figure>
          </>
        ) : (
          <Figure term="Tỉ lệ đúng đầu và cuối kỳ">
            <span className="text-sm font-medium">cần ít nhất 2 đề</span>
          </Figure>
        )}
      </dl>
      <div className="divide-y divide-rule border-t border-rule">
        <SkillGroup
          status="filled"
          note="hoặc vững, mới đạt trong kỳ"
          skills={summary.filledSkills}
        />
        <SkillGroup status="filling" skills={summary.practicingSkills} />
        <SkillGroup status="gap" skills={summary.gapSkills} />
      </div>
    </Sheet>
  )
}
