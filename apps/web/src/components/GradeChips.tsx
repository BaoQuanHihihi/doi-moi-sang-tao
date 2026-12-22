import { type Grade, GradeSchema } from '@dvs/shared'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'

const ALL_GRADES = 'all'

interface GradeChipsProps {
  value: Grade | null
  onChange: (grade: Grade | null) => void
}

/** Lọc theo lớp: "Mọi lớp", 6, 7, 8, 9. */
export function GradeChips({ value, onChange }: GradeChipsProps) {
  return (
    <RadioGroup
      aria-label="Lọc theo lớp"
      value={value === null ? ALL_GRADES : String(value)}
      onValueChange={(next) => onChange(GradeSchema.safeParse(Number(next)).data ?? null)}
    >
      <RadioChip value={ALL_GRADES} className="px-3">
        Mọi lớp
      </RadioChip>
      {GradeSchema.def.values.map((grade) => (
        <RadioChip key={grade} value={String(grade)} className="px-3.5" aria-label={`Lớp ${grade}`}>
          {grade}
        </RadioChip>
      ))}
    </RadioGroup>
  )
}
