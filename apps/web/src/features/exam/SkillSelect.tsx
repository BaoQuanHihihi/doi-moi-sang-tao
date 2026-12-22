import type { Exam, Topic } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import type { ComponentProps } from 'react'
import { Select } from '@/components/ui/select'
import { curriculumQuery } from '@/lib/queries'
import { topicIdOf } from './questionList'

interface SkillSelectProps extends Omit<ComponentProps<typeof Select>, 'value' | 'onChange'> {
  exam: Pick<Exam, 'topicIds' | 'gradeOfContent'>
  value: string
  onChange: (skillId: string) => void
}

/** Kỹ năng thuộc các chủ đề của đề; đề theo "Nội dung khác" thì cho chọn trong cả lớp. */
export function SkillSelect({ exam, value, onChange, ...props }: SkillSelectProps) {
  const { data: grades, isError } = useQuery(curriculumQuery)
  const allTopics = (grades ?? []).flatMap((entry): readonly Topic[] => entry.topics)
  const currentTopicId = topicIdOf(value)
  const topics = allTopics.filter(
    (topic) =>
      topic.id === currentTopicId ||
      (exam.topicIds.length > 0
        ? exam.topicIds.includes(topic.id)
        : topic.grade === exam.gradeOfContent),
  )
  if (!grades) {
    return (
      <Select {...props} disabled value={value}>
        <option value={value}>{isError ? 'Chưa tải được kỹ năng' : 'Đang tải kỹ năng'}</option>
      </Select>
    )
  }
  return (
    <Select {...props} value={value} onChange={(event) => onChange(event.target.value)}>
      {value === '' && <option value="">Chọn kỹ năng</option>}
      {topics.map((topic) => (
        <optgroup key={topic.id} label={topic.title}>
          {topic.skills.map((skill) => (
            <option key={skill.id} value={skill.id}>
              {skill.title}
            </option>
          ))}
        </optgroup>
      ))}
    </Select>
  )
}
