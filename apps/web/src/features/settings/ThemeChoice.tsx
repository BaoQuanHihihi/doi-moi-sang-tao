import { Monitor, Moon, Sun } from 'lucide-react'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'
import { type ThemeChoice as Choice, setTheme, useTheme } from '@/lib/theme'

const OPTIONS = [
  { value: 'system', label: 'Theo máy', icon: Monitor },
  { value: 'light', label: 'Sáng', icon: Sun },
  { value: 'dark', label: 'Tối', icon: Moon },
] as const satisfies readonly { value: Choice; label: string; icon: typeof Sun }[]

export function ThemeChoice() {
  const { choice } = useTheme()
  const pick = (value: string) => {
    const option = OPTIONS.find((item) => item.value === value)
    if (option) setTheme(option.value)
  }
  return (
    <RadioGroup aria-label="Màu nền" value={choice} onValueChange={pick}>
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <RadioChip key={value} value={value}>
          <Icon aria-hidden />
          {label}
        </RadioChip>
      ))}
    </RadioGroup>
  )
}
