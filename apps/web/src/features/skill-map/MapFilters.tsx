import type { Grade } from '@dvs/shared'
import { useId } from 'react'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import type { MapFilter, MapTopic } from './model'

interface MapFiltersProps {
  topics: readonly MapTopic[]
  grades: readonly Grade[]
  filter: MapFilter
  onChange: (filter: MapFilter) => void
}

/** Lọc theo lớp và chủ đề; đổi lớp thì bỏ chủ đề đang chọn. */
export function MapFilters({ topics, grades, filter, onChange }: MapFiltersProps) {
  const id = useId()
  const listed = grades.filter((grade) => filter.grade === null || grade === filter.grade)
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-rule bg-paper/60 px-5 py-3">
      <div className="flex items-center gap-2.5 max-sm:w-full">
        <Label htmlFor={`${id}-lop`} className="shrink-0 max-sm:w-14">
          Lớp
        </Label>
        <div className="max-sm:flex-1 sm:w-36">
          <Select
            id={`${id}-lop`}
            value={filter.grade ?? ''}
            onChange={({ target }) =>
              onChange({
                grade: grades.find((grade) => String(grade) === target.value) ?? null,
                topicId: null,
              })
            }
          >
            {grades.length > 1 && <option value="">Mọi lớp</option>}
            {grades.map((grade) => (
              <option key={grade} value={grade}>
                Lớp {grade}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="flex min-w-0 items-center gap-2.5 max-sm:w-full sm:flex-1">
        <Label htmlFor={`${id}-chu-de`} className="shrink-0 max-sm:w-14">
          Chủ đề
        </Label>
        <div className="min-w-0 flex-1 sm:max-w-md">
          <Select
            id={`${id}-chu-de`}
            value={filter.topicId ?? ''}
            onChange={({ target }) => onChange({ ...filter, topicId: target.value || null })}
          >
            <option value="">Mọi chủ đề</option>
            {listed.map((grade) => (
              <optgroup key={grade} label={`Lớp ${grade}`}>
                {topics
                  .filter((topic) => topic.grade === grade)
                  .map((topic) => (
                    <option key={topic.topicId} value={topic.topicId}>
                      {topic.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </Select>
        </div>
      </div>
    </div>
  )
}
