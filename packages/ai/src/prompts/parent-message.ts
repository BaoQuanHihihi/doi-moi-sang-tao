/**
 * Câu lệnh viết tin nhắn gửi phụ huynh (F10). Số liệu DUY NHẤT là `ReportSummary` (tính bằng quy tắc);
 * AI chỉ viết lại thành lời, bị cấm thêm con số nào khác. Sau khi nhận, lớp AI còn kiểm tra lại bằng code
 * (`findUnsupportedNumbers`).
 */
import { PARENT_MESSAGE_MAX, type ReportInput, type ReportSummary } from '@dvs/shared'
import { formatPercent, formatVietnamDate } from '../facts'
import { bullets, joinSections, type Prompt } from './common'

/** Độ dài tối đa của tin nhắn bản ngắn (bản đầy đủ: PARENT_MESSAGE_MAX). */
export const PARENT_SHORT_MAX = 450

export function parentMessageLimit(length: ReportInput['length']): number {
  return length === 'short' ? PARENT_SHORT_MAX : PARENT_MESSAGE_MAX
}

function skillList(skills: ReportSummary['filledSkills']): string {
  return skills.length > 0 ? skills.map((skill) => skill.title).join('; ') : '(không có)'
}

function factLines(summary: ReportSummary): string[] {
  const facts = [
    `Kỳ báo cáo: từ ${formatVietnamDate(summary.periodStart)} đến ${formatVietnamDate(summary.periodEnd)}.`,
    `Số đề em đã làm và được chấm trong kỳ: ${summary.examCount}.`,
  ]
  if (summary.accuracyStart !== null && summary.accuracyEnd !== null) {
    facts.push(
      `Tỉ lệ làm đúng đầu kỳ: ${formatPercent(summary.accuracyStart)}; cuối kỳ: ${formatPercent(summary.accuracyEnd)}.`,
    )
  } else {
    facts.push(
      'Chưa đủ dữ liệu để so sánh tỉ lệ đúng đầu kỳ và cuối kỳ: KHÔNG nêu tỉ lệ phần trăm nào.',
    )
  }
  facts.push(
    `Kỹ năng đã lấp hoặc đã vững trong kỳ (${summary.filledSkills.length}): ${skillList(summary.filledSkills)}.`,
    `Kỹ năng đang luyện (${summary.practicingSkills.length}): ${skillList(summary.practicingSkills)}.`,
    `Kỹ năng còn hổng (${summary.gapSkills.length}): ${skillList(summary.gapSkills)}.`,
    `Kế hoạch tuần tới: ${summary.plan ?? '(chưa có)'}`,
  )
  return bullets(facts)
}

export function parentMessagePrompt(input: ReportInput): Prompt {
  const { summary, addressTerm } = input
  const limit = parentMessageLimit(input.length)
  const system = joinSections([
    [
      'Bạn giúp một gia sư Toán viết tin nhắn Zalo gửi phụ huynh về tình hình học của học sinh.',
      'Bạn trả về đúng một đối tượng JSON theo schema đã cho; trường message là toàn bộ tin nhắn.',
    ],
    [
      'QUY TẮC',
      ...bullets([
        'CHỈ dùng số liệu trong mục SỐ LIỆU. Không nêu bất kỳ con số nào khác (không ước lượng, không làm tròn khác, không tự tính thêm, không đặt mục tiêu bằng số).',
        'Không bịa nhận xét ngoài dữ liệu; không hứa hẹn điểm số hay kết quả thi.',
        'Lịch sự, ấm áp, cụ thể, giọng tự nhiên của người Việt; câu ngắn, dễ đọc trên điện thoại.',
        'Văn bản thường: không Markdown, không tiêu đề, không gạch đầu dòng dài, không LaTeX, không emoji.',
        'Chỉ gọi học sinh bằng tên gọi được cung cấp; không nêu họ tên đầy đủ hay thông tin cá nhân khác.',
      ]),
    ],
  ])
  const user = joinSections([
    [
      `XƯNG HÔ: gia sư tự xưng là "${addressTerm}", gọi phụ huynh là "anh chị"; gọi học sinh là "${summary.displayName}" hoặc "con".`,
      `HỌC SINH: ${summary.displayName}, lớp ${summary.grade}.`,
    ],
    ['SỐ LIỆU (nguồn duy nhất):', ...factLines(summary)],
    [
      `ĐỘ DÀI: ${input.length === 'short' ? 'bản ngắn' : 'bản đầy đủ'}, tối đa ${limit} ký tự.`,
      'Bố cục gợi ý: chào → tiến bộ nổi bật → phần cần luyện thêm → kế hoạch tuần tới → cảm ơn.',
    ],
  ])
  return { system, user }
}
