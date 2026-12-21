import { z } from 'zod'

/**
 * Quy ước chung cho mọi schema:
 * - Mốc thời gian là số nguyên mili giây kể từ epoch (khớp cột integer ms trong SQLite).
 * - Trường "có thể vắng" dùng `.optional()`; trường mang nghĩa "chưa có / đã gỡ"
 *   (archivedAt, revokedAt, shareToken, target…) dùng `.nullable()`.
 *   Tầng API chịu trách nhiệm đổi `null` của CSDL thành `undefined` cho trường optional.
 */

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*'

/** Mã chủ đề, ví dụ `g6.luy-thua`. */
export const TOPIC_ID_PATTERN = new RegExp(`^g[6-9]\\.${SLUG}$`)
/** Mã kỹ năng, ví dụ `g6.luy-thua.nhan-cung-co-so`. */
export const SKILL_ID_PATTERN = new RegExp(`^g[6-9]\\.${SLUG}\\.${SLUG}$`)
/** Mã lỗi thường gặp (theo chủ đề), ví dụ `g6.luy-thua.err.nham-voi-phep-nhan`. */
export const ERROR_ID_PATTERN = new RegExp(`^g[6-9]\\.${SLUG}\\.err\\.${SLUG}$`)

/** Mã định danh bản ghi (CSDL hoặc dữ liệu mẫu). */
export const IdSchema = z.string().trim().min(1).max(100)

/** Mốc thời gian, mili giây kể từ epoch. */
export const TimestampSchema = z.number().int().nonnegative()

/** Tỉ lệ trong đoạn [0, 1], ví dụ độ chính xác hoặc độ tin cậy. */
export const RatioSchema = z.number().min(0).max(1)

/** Lớp học THCS: 6, 7, 8 hoặc 9. */
export const GradeSchema = z.literal([6, 7, 8, 9])
export type Grade = z.infer<typeof GradeSchema>

/** Mã chủ đề trong chương trình (packages/curriculum). */
export const TopicIdSchema = z.string().regex(TOPIC_ID_PATTERN, 'Mã chủ đề không hợp lệ.')

/** Mã kỹ năng trong chương trình (packages/curriculum). */
export const SkillIdSchema = z.string().regex(SKILL_ID_PATTERN, 'Mã kỹ năng không hợp lệ.')

/** Mã lỗi thường gặp trong kho lỗi chuẩn (packages/curriculum). */
export const ErrorIdSchema = z.string().regex(ERROR_ID_PATTERN, 'Mã lỗi không hợp lệ.')

const SVG_ROOT = /^(<\?xml[^>]*\?>\s*)?<svg[\s>]/i

/**
 * Mã SVG (chưa bảo đảm an toàn: server phải làm sạch trước khi lưu hoặc hiển thị).
 * Dùng refine thay cho `startsWith` để JSON Schema không có `format` lạ mà nhà cung cấp AI từ chối.
 */
export const SvgMarkupSchema = z
  .string()
  .trim()
  .max(100_000)
  .refine((svg) => SVG_ROOT.test(svg), { message: 'Hình minh họa phải là mã SVG.' })
