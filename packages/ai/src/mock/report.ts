/**
 * Tin nhắn phụ huynh ở chế độ mock (F10, docs/05 §6): chọn mẫu theo xu hướng, lớp, tháng, xưng hô
 * và độ dài, chỉ thay biến bằng số liệu của `ReportSummary` nên không thể có số bịa.
 */
import {
  canRender,
  joinVietnamese,
  type MockData,
  type ReportTemplate,
  type ReportTrend,
  renderTemplate,
  type TemplateVars,
} from '@dvs/mock-data'
import {
  type ParentMessageOutput,
  ParentMessageOutputSchema,
  type ReportInput,
  type ReportSummary,
} from '@dvs/shared'
import { findUnsupportedNumbers, formatPercent } from '../facts'
import { parentMessageLimit } from '../prompts'
import { AiError } from '../types'
import { rankMatching } from './common'

/** Chênh lệch tỉ lệ đúng tối thiểu để coi là tăng/giảm. */
const TREND_THRESHOLD = 0.05
const SKILLS_SHOWN = 3
const VN_OFFSET_MS = 7 * 60 * 60 * 1000

export function reportTrend(summary: ReportSummary): ReportTrend {
  const { accuracyStart, accuracyEnd } = summary
  if (accuracyStart === null || accuracyEnd === null || summary.examCount < 2) return 'new'
  const diff = accuracyEnd - accuracyStart
  if (diff >= TREND_THRESHOLD) return 'up'
  if (diff <= -TREND_THRESHOLD) return 'down'
  return 'flat'
}

function vietnamMonth(timestamp: number): number {
  return new Date(timestamp + VN_OFFSET_MS).getUTCMonth() + 1
}

/** Tên kỹ năng đứng giữa câu nên viết thường chữ đầu ("Tính góc…" → "tính góc…"). */
function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1)
}

/** Liệt kê tối đa 3 kỹ năng; nhiều hơn thì thêm "và một số kỹ năng khác" (không nêu số). */
function skillList(skills: ReportSummary['filledSkills']): string | undefined {
  if (skills.length === 0) return undefined
  const titles = skills.map((skill) => lowerFirst(skill.title))
  if (titles.length <= SKILLS_SHOWN) return joinVietnamese(titles)
  return `${titles.slice(0, SKILLS_SHOWN).join(', ')} và một số kỹ năng khác`
}

function sentence(text: string | undefined): string | undefined {
  const trimmed = text?.trim()
  if (!trimmed) return undefined
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

/** Tiếng "em" đứng riêng (không phải "xem", "đem"…) trong kế hoạch, luôn chỉ học sinh. */
const STUDENT_PRONOUN = /(?<!\p{L})(e)m(?!\p{L})/giu

/** Cách gọi học sinh trong tin nhắn: cô/thầy gọi "con", gia sư trẻ xưng anh/chị gọi "bạn". */
function planForParents(plan: string | null, addressTerm: ReportInput['addressTerm']) {
  const name = addressTerm === 'cô' || addressTerm === 'thầy' ? 'con' : 'bạn'
  return plan?.replace(STUDENT_PRONOUN, (_match, first: string) =>
    first === 'E' ? name.charAt(0).toUpperCase() + name.slice(1) : name,
  )
}

function reportVars(input: ReportInput): TemplateVars {
  const { summary, addressTerm } = input
  const { accuracyStart, accuracyEnd } = summary
  const compared = accuracyStart !== null && accuracyEnd !== null
  return {
    xung_ho: addressTerm,
    Xung_ho: addressTerm.charAt(0).toUpperCase() + addressTerm.slice(1),
    ten_goi: summary.displayName,
    lop: String(summary.grade),
    so_buoi: String(summary.examCount),
    ti_le_dau: compared ? formatPercent(accuracyStart) : undefined,
    ti_le_cuoi: compared ? formatPercent(accuracyEnd) : undefined,
    ky_nang_da_lap: skillList(summary.filledSkills),
    so_ky_nang_da_lap:
      summary.filledSkills.length > 0 ? String(summary.filledSkills.length) : undefined,
    ky_nang_dang_luyen: skillList(summary.practicingSkills),
    ky_nang_con_hong: skillList(summary.gapSkills),
    ke_hoach: sentence(planForParents(summary.plan, addressTerm)),
  }
}

export function mockParentMessage(input: ReportInput, data: MockData): ParentMessageOutput {
  const { summary } = input
  const vars = reportVars(input)
  const trend = reportTrend(summary)
  const month = vietnamMonth(summary.periodEnd)
  const limit = parentMessageLimit(input.length)
  const usable = (template: ReportTemplate) =>
    template.length === input.length &&
    (template.addressTerms === undefined || template.addressTerms.includes(input.addressTerm)) &&
    (template.when.trend === undefined || template.when.trend === trend) &&
    (template.when.grades === undefined || template.when.grades.includes(summary.grade)) &&
    (template.when.months === undefined || template.when.months.includes(month)) &&
    canRender(template.text, vars)
  const message = rankMatching(data.reports.templates, usable)
    .map((template) => renderTemplate(template.text, vars))
    .find((text) => text.length <= limit && findUnsupportedNumbers(text, summary).length === 0)
  if (!message) throw new AiError('unknown', { detail: 'Dữ liệu mẫu thiếu mẫu tin nhắn mặc định.' })
  return ParentMessageOutputSchema.parse({ message })
}
