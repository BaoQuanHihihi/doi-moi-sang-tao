import {
  BANK_QUERY_MAX,
  GradeSchema,
  LEVEL_LABELS,
  LevelSchema,
  QUESTION_TYPE_LABELS,
  QuestionTypeSchema,
} from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { SkillOptions } from '@/components/skills/SkillOptions'
import { SearchInput } from '@/components/ui/search-input'
import { Select } from '@/components/ui/select'
import { curriculumQuery } from '@/lib/queries'
import { type BankFilters, withGradeFilter } from './bankFilter'

interface BankFilterBarProps {
  value: BankFilters
  onChange: (next: BankFilters) => void
}

/** Ô tìm và bốn ô lọc: lớp, mức, loại, kỹ năng. */
export function BankFilterBar({ value, onChange }: BankFilterBarProps) {
  const { data: grades, isError } = useQuery(curriculumQuery)
  return (
    <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3">
      <SearchInput
        aria-label="Tìm câu hỏi"
        placeholder="Tìm trong đề bài, kỹ năng, chủ đề"
        className="col-span-full"
        maxLength={BANK_QUERY_MAX}
        value={value.query}
        onChange={(event) => onChange({ ...value, query: event.target.value })}
      />
      <div>
        <Select
          aria-label="Lớp"
          value={value.grade ?? ''}
          onChange={({ target }) =>
            onChange(
              withGradeFilter(value, GradeSchema.safeParse(Number(target.value)).data ?? null),
            )
          }
        >
          <option value="">Mọi lớp</option>
          {GradeSchema.def.values.map((grade) => (
            <option key={grade} value={grade}>
              Lớp {grade}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Select
          aria-label="Mức độ"
          value={value.level ?? ''}
          onChange={({ target }) =>
            onChange({ ...value, level: LevelSchema.safeParse(target.value).data ?? null })
          }
        >
          <option value="">Mọi mức</option>
          {LevelSchema.options.map((level) => (
            <option key={level} value={level}>
              {LEVEL_LABELS[level]}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Select
          aria-label="Loại câu"
          value={value.type ?? ''}
          onChange={({ target }) =>
            onChange({ ...value, type: QuestionTypeSchema.safeParse(target.value).data ?? null })
          }
        >
          <option value="">Mọi loại</option>
          {QuestionTypeSchema.options.map((type) => (
            <option key={type} value={type}>
              {QUESTION_TYPE_LABELS[type]}
            </option>
          ))}
        </Select>
      </div>
      <div className="min-w-0 sm:col-span-full">
        <Select
          aria-label="Kỹ năng"
          disabled={!grades}
          value={value.scope}
          onChange={({ target }) => onChange({ ...value, scope: target.value })}
        >
          <option value="">{isError && !grades ? 'Chưa tải được kỹ năng' : 'Mọi kỹ năng'}</option>
          <SkillOptions grades={grades ?? []} grade={value.grade} withTopics />
        </Select>
      </div>
    </div>
  )
}
