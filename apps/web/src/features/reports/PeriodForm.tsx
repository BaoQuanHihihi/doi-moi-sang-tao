import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioChip, RadioGroup } from '@/components/ui/radio-group'
import { FormAlert } from '@/features/auth/FormAlert'
import {
  DEFAULT_WEEKS,
  type Period,
  type PeriodChoice,
  rangeOfWeeks,
  resolvePeriod,
  toDateInput,
  WEEK_PRESETS,
} from './period'

interface PeriodFormProps {
  /** Đã có báo cáo đang mở: nút cam nhường cho "Sao chép tin nhắn". */
  isSecondary: boolean
  pending: boolean
  error: unknown
  onCreate: (period: Period) => void
  /** Đổi khoảng thời gian: lỗi của lần tạo trước không còn đúng nữa. */
  onEdit: () => void
}

/** Chọn khoảng thời gian rồi tạo báo cáo; mặc định 4 tuần gần nhất. */
export function PeriodForm({ isSecondary, pending, error, onCreate, onEdit }: PeriodFormProps) {
  const labelId = useId()
  const [choice, setChoice] = useState<PeriodChoice>(DEFAULT_WEEKS)
  const [range, setRange] = useState(() => rangeOfWeeks(DEFAULT_WEEKS, Date.now()))
  const [rangeError, setRangeError] = useState<string>()

  const edit = () => {
    setRangeError(undefined)
    onEdit()
  }
  const editRange = (patch: Partial<typeof range>) => {
    setRange({ ...range, ...patch })
    edit()
  }
  const submit = () => {
    const result = resolvePeriod(choice, range, Date.now())
    if ('error' in result) {
      setRangeError(result.error)
      return
    }
    setRangeError(undefined)
    onCreate(result.period)
  }

  return (
    <form
      noValidate
      className="rounded-sheet border border-rule bg-sheet p-5 shadow-sheet"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <p id={labelId} className="mb-2.5 font-bold">
        Báo cáo cho khoảng thời gian nào?
      </p>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <RadioGroup
          aria-labelledby={labelId}
          value={String(choice)}
          onValueChange={(value) => {
            setChoice(WEEK_PRESETS.find((weeks) => String(weeks) === value) ?? 'custom')
            edit()
          }}
        >
          {WEEK_PRESETS.map((weeks) => (
            <RadioChip key={weeks} value={String(weeks)}>
              {weeks} tuần gần nhất
            </RadioChip>
          ))}
          <RadioChip value="custom">Tự chọn ngày</RadioChip>
        </RadioGroup>
        <Button
          type="submit"
          variant={isSecondary ? 'outline' : 'primary'}
          pending={pending}
          className="max-sm:w-full"
        >
          Tạo báo cáo
        </Button>
      </div>
      {choice === 'custom' && (
        <div className="mt-4 grid max-w-md grid-cols-2 gap-3">
          <Field label="Từ ngày">
            {(control) => (
              <Input
                {...control}
                type="date"
                max={toDateInput(Date.now())}
                value={range.from}
                onChange={(event) => editRange({ from: event.target.value })}
              />
            )}
          </Field>
          <Field label="Đến ngày">
            {(control) => (
              <Input
                {...control}
                type="date"
                max={toDateInput(Date.now())}
                value={range.to}
                onChange={(event) => editRange({ to: event.target.value })}
              />
            )}
          </Field>
        </div>
      )}
      <div role="alert">
        {rangeError && <p className="mt-3 text-sm font-medium text-pen-red">{rangeError}</p>}
      </div>
      {error && !rangeError ? (
        <div className="mt-3">
          <FormAlert error={error} />
        </div>
      ) : null}
    </form>
  )
}
