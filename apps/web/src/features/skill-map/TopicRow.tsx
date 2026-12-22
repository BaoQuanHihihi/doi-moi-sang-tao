import { cn } from 'cn'
import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import type { MapSkill, MapTopic } from './model'
import { type CellChange, SkillCell } from './SkillCell'

interface SkillCellsProps {
  topic: MapTopic
  changes: ReadonlyMap<string, CellChange>
  onOpenSkill: (skill: MapSkill, trigger: HTMLButtonElement) => void
}

function SkillCells({ topic, changes, onOpenSkill }: SkillCellsProps) {
  return (
    <ul className="bg-grid-paper grid grid-cols-[repeat(auto-fill,minmax(9.75rem,1fr))] overflow-hidden">
      {topic.skills.map((skill) => (
        <li key={skill.skillId} className="-mr-px -mb-px border-r border-b border-rule-strong/35">
          <SkillCell
            skill={skill}
            change={changes.get(skill.skillId)}
            onOpen={(trigger) => onOpenSkill(skill, trigger)}
          />
        </li>
      ))}
    </ul>
  )
}

interface TopicRowProps extends SkillCellsProps {
  /** Ghi thêm lớp khi bản đồ có nhiều lớp. */
  showGrade: boolean
}

/** Một dòng của bản đồ: tên chủ đề ngoài lề đỏ, các kỹ năng là các ô bên phải. */
export function TopicRow({ topic, showGrade, ...cells }: TopicRowProps) {
  const titleId = useId()
  const tested = topic.skills.filter((skill) => skill.history.length > 0).length
  return (
    <section
      aria-labelledby={titleId}
      className="grid border-b border-rule-strong/50 last:border-b-0 lg:grid-cols-[13rem_minmax(0,1fr)]"
    >
      <div className="border-margin-red px-5 py-3.5 max-lg:border-l-4 lg:border-r lg:py-4">
        <h3 id={titleId} className="font-bold text-pretty lg:text-sm">
          {topic.title}
        </h3>
        <p className="text-sm text-ink-soft">
          {showGrade && `Lớp ${topic.grade}. `}
          {tested > 0 ? `Đã kiểm tra ${tested}/${topic.skills.length}` : 'Chưa kiểm tra'}
        </p>
      </div>
      <SkillCells topic={topic} {...cells} />
    </section>
  )
}

/** Các ô trống thu nhỏ: mỗi ô một kỹ năng chưa kiểm tra. */
function BlankSquares({ count }: { count: number }) {
  return (
    <span aria-hidden className="flex gap-1">
      {Array.from({ length: count }, (_, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: các ô giống hệt nhau
          key={index}
          className="size-5 rounded-sm border-[1.5px] border-dashed border-rule-strong/70"
        />
      ))}
    </span>
  )
}

interface BlankTopicRowProps extends TopicRowProps {
  isOpen: boolean
  onToggle: () => void
}

/** Chủ đề chưa có bài làm: gập thành một dòng, mở ra mới thấy từng kỹ năng. */
export function BlankTopicRow({
  topic,
  showGrade,
  isOpen,
  onToggle,
  ...cells
}: BlankTopicRowProps) {
  const cellsId = useId()
  return (
    <section className="border-b border-rule last:border-b-0">
      <h4>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={cellsId}
          onClick={onToggle}
          className="grid min-h-13 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-5 py-3 text-left text-sm outline-offset-[-3px] hover:bg-paper-deep/60 sm:grid-cols-[minmax(0,1fr)_13rem_auto]"
        >
          <span className="font-medium text-pretty">
            {topic.title}
            {showGrade && <span className="text-ink-soft"> (lớp {topic.grade})</span>}
            <span className="sr-only">, {topic.skills.length} kỹ năng</span>
          </span>
          <span className="max-sm:col-start-1 max-sm:row-start-2">
            <BlankSquares count={topic.skills.length} />
          </span>
          <ChevronDown
            aria-hidden
            className={cn('size-5 text-ink-soft transition-transform', isOpen && 'rotate-180')}
          />
        </button>
      </h4>
      <div id={cellsId} hidden={!isOpen} className="border-t border-rule">
        {isOpen && <SkillCells topic={topic} {...cells} />}
      </div>
    </section>
  )
}
