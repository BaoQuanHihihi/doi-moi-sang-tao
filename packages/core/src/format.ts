/** Việt Nam dùng UTC+7 quanh năm (không có giờ mùa hè), nên một độ lệch cố định là chính xác. */
const VIETNAM_UTC_OFFSET_MS = 7 * 60 * 60 * 1000

const pad2 = (value: number): string => String(value).padStart(2, '0')

/**
 * Định dạng mốc thời gian (ms) thành `dd/MM` theo giờ Việt Nam.
 * Cố định múi giờ để kết quả không phụ thuộc máy chủ chạy ở đâu (và test ổn định).
 */
export function formatDayMonth(timestampMs: number): string {
  const shifted = new Date(timestampMs + VIETNAM_UTC_OFFSET_MS)
  return `${pad2(shifted.getUTCDate())}/${pad2(shifted.getUTCMonth() + 1)}`
}
