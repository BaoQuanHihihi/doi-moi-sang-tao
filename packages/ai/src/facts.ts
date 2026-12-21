/**
 * Kiểm tra tin nhắn phụ huynh không có số liệu nào ngoài số liệu tổng hợp (F10, docs/01 §4).
 * Số được phép: các trường của `ReportSummary`, số nằm trong tên kỹ năng và kế hoạch, ngày đầu/cuối kỳ,
 * độ dài kỳ (ngày, tuần).
 */
import type { ReportSummary } from '@dvs/shared'

const DAY_MS = 24 * 60 * 60 * 1000
const VN_OFFSET_MS = 7 * 60 * 60 * 1000
const NUMBER = /\d+(?:[.,]\d+)?/g

/** Tỉ lệ 0–1 → "65%" (làm tròn tới phần trăm). */
export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`
}

/** Ngày dd/MM theo giờ Việt Nam. */
export function formatVietnamDate(timestamp: number): string {
  const date = new Date(timestamp + VN_OFFSET_MS)
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}/${month}`
}

function canonical(raw: string): string {
  return String(Number(raw.replace(',', '.')))
}

/** Các số xuất hiện trong văn bản, đã chuẩn hóa (`05` → `5`, `65,5` → `65.5`). */
export function extractNumbers(text: string): string[] {
  return [...text.matchAll(NUMBER)].map((match) => canonical(match[0]))
}

/** Tập số mà tin nhắn được phép nhắc tới. */
export function allowedReportNumbers(summary: ReportSummary): Set<string> {
  const values: number[] = [summary.examCount, summary.grade]
  if (summary.grade === 9) values.push(10) // "thi vào lớp 10"
  const percents = [summary.accuracyStart, summary.accuracyEnd]
    .filter((value): value is number => value !== null)
    .map((value) => Math.round(value * 100))
  values.push(...percents)
  if (percents.length === 2) values.push(Math.abs((percents[1] ?? 0) - (percents[0] ?? 0)))
  values.push(
    summary.filledSkills.length,
    summary.practicingSkills.length,
    summary.gapSkills.length,
    ...Object.values(summary.skillCounts),
  )
  const days = Math.round((summary.periodEnd - summary.periodStart) / DAY_MS)
  values.push(days, Math.round(days / 7))
  const allowed = new Set(values.map((value) => canonical(String(value))))
  const texts = [
    ...summary.filledSkills.map((skill) => skill.title),
    ...summary.practicingSkills.map((skill) => skill.title),
    ...summary.gapSkills.map((skill) => skill.title),
    summary.plan ?? '',
    formatVietnamDate(summary.periodStart),
    formatVietnamDate(summary.periodEnd),
    String(new Date(summary.periodEnd + VN_OFFSET_MS).getUTCFullYear()),
  ]
  for (const text of texts) for (const value of extractNumbers(text)) allowed.add(value)
  return allowed
}

/** Các số trong tin nhắn KHÔNG có trong số liệu tổng hợp (rỗng = hợp lệ). */
export function findUnsupportedNumbers(message: string, summary: ReportSummary): string[] {
  const allowed = allowedReportNumbers(summary)
  return [...new Set(extractNumbers(message).filter((value) => !allowed.has(value)))]
}
