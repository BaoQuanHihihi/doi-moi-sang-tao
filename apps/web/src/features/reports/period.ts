/** Khoảng thời gian của báo cáo (F10), tính theo ngày lịch Việt Nam. */
const DAY_MS = 24 * 60 * 60 * 1000
const VN_OFFSET_MS = 7 * 60 * 60 * 1000
const DAYS_PER_WEEK = 7

export const WEEK_PRESETS = [2, 4, 8] as const
export const DEFAULT_WEEKS = 4

export type PeriodChoice = (typeof WEEK_PRESETS)[number] | 'custom'

export interface DateRange {
  /** Giá trị của ô nhập ngày: "2026-12-22". */
  from: string
  to: string
}

export interface Period {
  periodStart: number
  periodEnd: number
}

/** Thời điểm → giá trị ô nhập ngày theo giờ Việt Nam. */
export const toDateInput = (time: number): string =>
  new Date(time + VN_OFFSET_MS).toISOString().slice(0, 10)

/** 0 giờ ngày đó ở Việt Nam; ô trống hoặc gõ dở thì `null`. */
function startOfDay(value: string): number | null {
  const time = Date.parse(`${value}T00:00:00+07:00`)
  return Number.isNaN(time) ? null : time
}

/** Khoảng mặc định khi vừa chuyển sang tự chọn ngày. */
export const rangeOfWeeks = (weeks: number, now: number): DateRange => ({
  from: toDateInput(now - weeks * DAYS_PER_WEEK * DAY_MS),
  to: toDateInput(now),
})

export type PeriodResult = { period: Period } | { error: string }

/** Lấy trọn cả ngày đầu và ngày cuối, nhưng không vượt quá hiện tại. */
export function resolvePeriod(choice: PeriodChoice, range: DateRange, now: number): PeriodResult {
  const { from, to } = choice === 'custom' ? range : rangeOfWeeks(choice, now)
  const start = startOfDay(from)
  const end = startOfDay(to)
  if (start === null || end === null) return { error: 'Chọn đủ ngày bắt đầu và ngày kết thúc.' }
  if (start > end) return { error: 'Ngày bắt đầu phải trước ngày kết thúc.' }
  if (start > now) return { error: 'Ngày bắt đầu chưa tới.' }
  return { period: { periodStart: start, periodEnd: Math.min(end + DAY_MS - 1, now) } }
}
