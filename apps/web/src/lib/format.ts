/** Định dạng ngày, số cho giao diện tiếng Việt (giờ Việt Nam). */
const TIME_ZONE = 'Asia/Ho_Chi_Minh'
const DAY_MS = 24 * 60 * 60 * 1000
const VN_OFFSET_MS = 7 * 60 * 60 * 1000
const SECONDS_PER_MINUTE = 60

const longDate = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const shortDate = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIME_ZONE,
  day: 'numeric',
  month: 'numeric',
})
const fullDate = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIME_ZONE,
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
})
const clock = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
})

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('vi') + text.slice(1)

/** "Thứ Ba, 22 tháng 12" */
export const formatLongDate = (time: number) => capitalize(longDate.format(time))

/** "22/12" */
export const formatShortDate = (time: number) => shortDate.format(time)

/** "22/12/2026" */
export const formatFullDate = (time: number) => fullDate.format(time)

/** "14:05" */
export const formatClock = (time: number) => clock.format(time)

/** Số ngày lịch (theo giờ Việt Nam) từ `time` tới `now`. */
export function calendarDaysBetween(time: number, now: number): number {
  const day = (value: number) => Math.floor((value + VN_OFFSET_MS) / DAY_MS)
  return day(now) - day(time)
}

/** "hôm nay", "hôm qua", "5 ngày trước" */
export function formatDaysAgo(time: number, now: number = Date.now()): string {
  const days = Math.max(0, calendarDaysBetween(time, now))
  if (days === 0) return 'hôm nay'
  if (days === 1) return 'hôm qua'
  return `${days} ngày trước`
}

/** 72 → "1 phút 12 giây" */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE)
  const seconds = totalSeconds % SECONDS_PER_MINUTE
  if (minutes === 0) return `${seconds} giây`
  return seconds === 0 ? `${minutes} phút` : `${minutes} phút ${seconds} giây`
}

/** Chữ cái đầu của tên gọi (từ cuối): "Nguyễn Minh An" → "A". */
export function initialOf(name: string): string {
  const [first = '?'] = name.trim().split(/\s+/).at(-1) ?? ''
  return first.toLocaleUpperCase('vi')
}

/** Chuẩn hóa để tìm kiếm: chữ thường, bỏ dấu ("Đỗ Ân" → "do an"). */
export const searchText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replaceAll('đ', 'd')

/** 0.625 → "63%" */
export const formatPercent = (ratio: number): string => `${Math.round(ratio * 100)}%`

const BYTES_PER_KB = 1024

/** 1536 → "2 KB", 2621440 → "2,5 MB" */
export function formatFileSize(bytes: number): string {
  const kilobytes = bytes / BYTES_PER_KB
  if (kilobytes < BYTES_PER_KB) return `${Math.max(1, Math.round(kilobytes))} KB`
  const megabytes = (kilobytes / BYTES_PER_KB).toLocaleString('vi-VN', { maximumFractionDigits: 1 })
  return `${megabytes} MB`
}
