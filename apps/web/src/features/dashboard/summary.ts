import type { Dashboard } from '@dvs/shared'

/** Một câu tóm tắt việc hôm nay, ví dụ "Có 1 đề chờ chấm và 2 em cần chú ý." */
export function summarizeToday({ attention, ungradedExams }: Dashboard): string {
  const parts = [
    ungradedExams.length > 0 ? `${ungradedExams.length} đề chờ chấm` : null,
    attention.length > 0 ? `${attention.length} em cần chú ý` : null,
  ].filter((part) => part !== null)
  return parts.length > 0 ? `Có ${parts.join(' và ')}.` : 'Không có việc nào đang chờ.'
}
