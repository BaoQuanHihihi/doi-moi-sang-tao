import { type Grade, GradeSchema, type Topic } from '@dvs/shared'
import { ChevronDown } from 'lucide-react'
import { Accordion } from 'radix-ui'
import { useId, useState } from 'react'
import { StatusStamp } from '@/components/skills/StatusStamp'
import { Checkbox } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'
import { type ExamDraft, pickedTopics, toggleSkills, topicState } from './draft'

const CUSTOM_TOPIC_MAX = 300
const CHECKED = { none: false, some: 'indeterminate', all: true } as const

interface TopicItemProps {
  topic: Topic
  skillIds: readonly string[]
  gapSkillIds: ReadonlySet<string>
  onToggle: (ids: readonly string[], selected: boolean) => void
}

function TopicItem({ topic, skillIds, gapSkillIds, onToggle }: TopicItemProps) {
  const state = topicState(topic, skillIds)
  const allIds = topic.skills.map((skill) => skill.id)
  const pickedCount = allIds.filter((id) => skillIds.includes(id)).length
  const gapCount = allIds.filter((id) => gapSkillIds.has(id)).length
  return (
    <Accordion.Item value={topic.id} className="border-b border-rule last:border-b-0">
      <div className="flex items-stretch">
        {/* Nhãn bao quanh để vùng chạm đủ 44 px. */}
        {/* biome-ignore lint/a11y/noLabelWithoutControl: Checkbox bên trong là ô điều khiển */}
        <label className="grid w-12 shrink-0 cursor-pointer place-items-center">
          <Checkbox
            aria-label={`Chọn cả chủ đề ${topic.title}`}
            checked={CHECKED[state]}
            onCheckedChange={() => onToggle(allIds, state !== 'all')}
          />
        </label>
        <Accordion.Header asChild>
          <h4 className="min-w-0 flex-1">
            <Accordion.Trigger className="group flex min-h-12 w-full items-center gap-3 py-2 pr-3 text-left outline-offset-[-3px]">
              <span className="min-w-0 flex-1 font-medium text-pretty">{topic.title}</span>
              <span className="shrink-0 text-right text-sm">
                {pickedCount > 0 ? (
                  <span className="font-semibold tabular-nums">
                    {pickedCount}/{allIds.length}
                    <span className="sr-only"> kỹ năng đã chọn</span>
                  </span>
                ) : (
                  gapCount > 0 && <span className="font-medium text-gap">{gapCount} đang hổng</span>
                )}
              </span>
              <ChevronDown
                className="size-5 shrink-0 text-ink-soft transition-transform group-data-[state=open]:rotate-180"
                aria-hidden
              />
            </Accordion.Trigger>
          </h4>
        </Accordion.Header>
      </div>
      <Accordion.Content>
        <ul className="pb-2">
          {topic.skills.map((skill) => (
            <li key={skill.id}>
              {/* biome-ignore lint/a11y/noLabelWithoutControl: Checkbox bên trong là ô điều khiển */}
              <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5 pr-3 pl-12 hover:bg-paper-deep">
                <Checkbox
                  checked={skillIds.includes(skill.id)}
                  onCheckedChange={(checked) => onToggle([skill.id], checked === true)}
                />
                {/* Điện thoại: dấu nằm dưới tên, để tên kỹ năng không bị ép thành cột hẹp. */}
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                  <span className="min-w-0 text-sm text-pretty sm:flex-1">{skill.title}</span>
                  {gapSkillIds.has(skill.id) && <StatusStamp status="gap" tilted={false} />}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </Accordion.Content>
    </Accordion.Item>
  )
}

interface ContentStepProps {
  draft: ExamDraft
  topics: readonly Topic[]
  gapSkillIds: ReadonlySet<string>
  onChange: (patch: Partial<ExamDraft>) => void
}

/** Bước 2: lớp, chủ đề, kỹ năng theo mục lục, và nội dung khác tự nhập. */
export function ContentStep({ draft, topics, gapSkillIds, onChange }: ContentStepProps) {
  const gradeLabelId = useId()
  // Mở sẵn chủ đề mới chọn một phần để thấy ngay kỹ năng nào đang được chọn.
  const [openTopics, setOpenTopics] = useState(() =>
    pickedTopics(topics, draft.skillIds)
      .filter((topic) => topicState(topic, draft.skillIds) === 'some')
      .map((topic) => topic.id),
  )
  return (
    <div className="grid gap-5">
      <div className="grid gap-1.5">
        <p id={gradeLabelId} className="text-sm font-semibold">
          Nội dung lớp
        </p>
        <RadioGroup
          aria-labelledby={gradeLabelId}
          value={String(draft.grade)}
          onValueChange={(value) => onChange({ grade: GradeSchema.parse(Number(value)) as Grade })}
        >
          {GradeSchema.def.values.map((grade) => (
            <RadioChip key={grade} value={String(grade)} className="min-w-13 justify-center">
              {grade}
            </RadioChip>
          ))}
        </RadioGroup>
      </div>
      <div className="grid gap-1.5">
        <p className="text-sm font-semibold">Chủ đề và kỹ năng</p>
        <Accordion.Root
          type="multiple"
          value={openTopics}
          onValueChange={setOpenTopics}
          className="rounded-md border-[1.5px] border-rule-strong"
        >
          {topics.map((topic) => (
            <TopicItem
              key={topic.id}
              topic={topic}
              skillIds={draft.skillIds}
              gapSkillIds={gapSkillIds}
              onToggle={(ids, selected) =>
                onChange({ skillIds: toggleSkills(draft.skillIds, ids, selected) })
              }
            />
          ))}
        </Accordion.Root>
      </div>
      <Field label="Nội dung khác" hint="Dùng khi mục lục chưa có phần bạn cần.">
        {(control) => (
          <Input
            {...control}
            maxLength={CUSTOM_TOPIC_MAX}
            placeholder="Ví dụ: Ôn giữa kỳ chương 1 và 2"
            value={draft.customTopic}
            onChange={(event) => onChange({ customTopic: event.target.value })}
          />
        )}
      </Field>
    </div>
  )
}
