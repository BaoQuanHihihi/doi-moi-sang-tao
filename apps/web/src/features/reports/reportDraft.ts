/** Bản nháp của một báo cáo: gia sư sửa tin nhắn và kế hoạch trước khi gửi (logic thuần). */
import { PARENT_MESSAGE_MAX, REPORT_PLAN_MAX, type Report, type ReportPatch } from '@dvs/shared'

export interface ReportDraft {
  message: string
  plan: string
  /** Có hiện kế hoạch trên trang phụ huynh không. */
  showPlan: boolean
}

export const draftOf = (report: Report): ReportDraft => ({
  message: report.message,
  plan: report.summary.plan ?? '',
  showPlan: report.summary.plan !== null,
})

/** Kế hoạch sẽ lưu: tắt hoặc bỏ trống đều là ẩn. */
const planOf = (draft: ReportDraft): string | null =>
  draft.showPlan ? draft.plan.trim() || null : null

export const lengthOf = (text: string): number => text.trim().length

/** Phần đã đổi so với bản đã lưu; `null` khi chưa đổi gì. */
export function changesOf(
  report: Report,
  draft: ReportDraft,
): Pick<ReportPatch, 'message' | 'plan'> | null {
  const message = draft.message.trim()
  const plan = planOf(draft)
  const changes = {
    ...(message === report.message ? {} : { message }),
    ...(plan === report.summary.plan ? {} : { plan }),
  }
  return Object.keys(changes).length > 0 ? changes : null
}

export function messageError(message: string): string | undefined {
  const length = lengthOf(message)
  if (length === 0) return 'Tin nhắn đang trống.'
  if (length > PARENT_MESSAGE_MAX) {
    return `Dài quá ${length - PARENT_MESSAGE_MAX} ký tự. Rút gọn còn ${PARENT_MESSAGE_MAX} để gửi được.`
  }
  return undefined
}

export const planError = (draft: ReportDraft): string | undefined =>
  draft.showPlan && lengthOf(draft.plan) > REPORT_PLAN_MAX
    ? `Kế hoạch dài quá ${lengthOf(draft.plan) - REPORT_PLAN_MAX} ký tự.`
    : undefined

export type ShareState = 'private' | 'shared' | 'revoked'

export function shareStateOf({ shareToken, revokedAt }: Report): ShareState {
  if (shareToken === null) return 'private'
  return revokedAt === null ? 'shared' : 'revoked'
}

export const shareUrl = (token: string): string => `${window.location.origin}/bao-cao/${token}`
