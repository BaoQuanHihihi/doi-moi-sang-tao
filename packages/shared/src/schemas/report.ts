import { z } from 'zod'
import { REPORT_MESSAGE_MAX, STUDENT_NAME_MAX } from '../constants'
import { GradeSchema, IdSchema, RatioSchema, SkillIdSchema, TimestampSchema } from './common'
import { SkillStatusSchema } from './enums'

/** Tham chiếu ngắn tới một kỹ năng, kèm tên để hiển thị và đưa vào tin nhắn. */
export const SkillRefSchema = z.object({
  skillId: SkillIdSchema,
  title: z.string().trim().min(1),
})
export type SkillRef = z.infer<typeof SkillRefSchema>

/**
 * Số liệu tổng hợp bằng quy tắc cho báo cáo phụ huynh (F10).
 * Đây là nguồn số liệu DUY NHẤT của tin nhắn: AI không được nêu con số nào ngoài các trường này.
 */
export const ReportSummarySchema = z.object({
  /** Tên gọi của em (không phải họ tên đầy đủ, R6). */
  displayName: z.string().trim().min(1).max(STUDENT_NAME_MAX),
  grade: GradeSchema,
  periodStart: TimestampSchema,
  periodEnd: TimestampSchema,
  /** Số đề đã chấm trong kỳ. */
  examCount: z.number().int().nonnegative(),
  /** Tỉ lệ đúng đầu kỳ và cuối kỳ; `null` nếu chưa đủ dữ liệu. */
  accuracyStart: RatioSchema.nullable(),
  accuracyEnd: RatioSchema.nullable(),
  /** Kỹ năng chuyển sang "Đã lấp" hoặc "Vững" trong kỳ. */
  filledSkills: z.array(SkillRefSchema),
  /** Kỹ năng "Đang lấp". */
  practicingSkills: z.array(SkillRefSchema),
  /** Kỹ năng còn "Đang hổng". */
  gapSkills: z.array(SkillRefSchema),
  /** Số kỹ năng theo từng trạng thái ở cuối kỳ. */
  skillCounts: z.record(SkillStatusSchema, z.number().int().nonnegative()),
  /** Kế hoạch tuần tới, lấy từ gợi ý của phân tích gần nhất. */
  plan: z.string().trim().min(1).nullable(),
})
export type ReportSummary = z.infer<typeof ReportSummarySchema>

/** Báo cáo tiến bộ đã tạo. */
export const ReportSchema = z.object({
  id: IdSchema,
  studentId: IdSchema,
  periodStart: TimestampSchema,
  periodEnd: TimestampSchema,
  summary: ReportSummarySchema,
  /** Tin nhắn gửi phụ huynh (gia sư có thể sửa). */
  message: z.string().trim().min(1).max(REPORT_MESSAGE_MAX),
  /** Mã bí mật của trang công khai; `null` nếu chưa chia sẻ. */
  shareToken: z.string().trim().min(1).nullable(),
  /** Thời điểm thu hồi liên kết; `null` nếu còn hiệu lực. */
  revokedAt: TimestampSchema.nullable(),
  createdAt: TimestampSchema,
})
export type Report = z.infer<typeof ReportSchema>
