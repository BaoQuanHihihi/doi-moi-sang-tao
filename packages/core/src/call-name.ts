/**
 * Họ hầu như không dùng làm tên gọi, nên tên hai tiếng bắt đầu bằng họ này là "họ + tên".
 * Bỏ ngoài các họ hay gặp trong tên đôi (Hoàng Anh, Mai Chi, Hà My, Dương…): gia sư tự nhập tên gọi.
 */
const SURNAMES = new Set(
  'nguyễn trần lê phạm huỳnh võ vũ phan đặng bùi đỗ ngô hồ đinh đoàn trịnh lương'.split(' '),
)
/** Tên đệm không đi vào tên gọi ("Trần Thị Mai" → "Mai"). */
const MIDDLE_NAMES = new Set(['thị', 'văn'])
const CALL_NAME_WORDS = 2

/**
 * Tên gọi của em, dùng ở mọi nơi dữ liệu ra ngoài ứng dụng (AI, trang công khai – R6, docs/01 §7).
 * Gia sư được nhắc nhập tên gọi, nhưng nếu nhập cả họ tên thì hàm này bỏ họ:
 * "Nguyễn Minh An" → "Minh An", "Trần Thị Mai" → "Mai", "Minh An" giữ nguyên.
 */
export function callName(fullName: string): string {
  const words = fullName.normalize('NFC').trim().split(/\s+/)
  const [first = ''] = words
  const withoutSurname =
    words.length > CALL_NAME_WORDS || (words.length > 1 && SURNAMES.has(first.toLowerCase()))
      ? words.slice(1)
      : words
  const last = withoutSurname.slice(-CALL_NAME_WORDS)
  const hasMiddleName = last.length > 1 && MIDDLE_NAMES.has((last[0] ?? '').toLowerCase())
  return (hasMiddleName ? last.slice(1) : last).join(' ')
}
