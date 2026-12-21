import { z } from 'zod'
import { STUDENT_NAME_MAX, STUDENT_NOTE_MAX } from '../constants'
import { GradeSchema, IdSchema, RatioSchema, TimestampSchema } from './common'

const NoteFieldSchema = z.string().trim().max(STUDENT_NOTE_MAX)

/** Ghi chú có cấu trúc trong hồ sơ học sinh (F02); mọi ô đều không bắt buộc. */
export const StudentNotesSchema = z.object({
  /** Mức học hiện tại. */
  level: NoteFieldSchema.optional(),
  /** Lỗi hay mắc. */
  commonMistakes: NoteFieldSchema.optional(),
  /** Thái độ khi học. */
  attitude: NoteFieldSchema.optional(),
  /** Mục tiêu và thời hạn. */
  goal: NoteFieldSchema.optional(),
})
export type StudentNotes = z.infer<typeof StudentNotesSchema>

const StudentNameSchema = z.string().trim().min(1).max(STUDENT_NAME_MAX)

/** Hồ sơ học sinh như API trả về. */
export const StudentSchema = z.object({
  id: IdSchema,
  name: StudentNameSchema,
  grade: GradeSchema,
  notes: StudentNotesSchema,
  /** Màu avatar do hệ thống tự sinh (giá trị màu CSS). */
  avatarColor: z.string().trim().min(1).max(32),
  /** Thời điểm lưu trữ (ẩn khỏi danh sách); `null` nếu đang hoạt động. */
  archivedAt: TimestampSchema.nullable(),
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
})
export type Student = z.infer<typeof StudentSchema>

/** Dữ liệu gia sư nhập khi tạo hoặc sửa học sinh. */
export const StudentInputSchema = z.object({
  name: StudentNameSchema,
  grade: GradeSchema,
  notes: StudentNotesSchema.default({}),
})
export type StudentInput = z.infer<typeof StudentInputSchema>

/** Dữ liệu sửa hồ sơ: gửi trường nào sửa trường đó; `archived` lưu trữ (true) hoặc bỏ lưu trữ (false). */
export const StudentPatchSchema = z
  .object({
    name: StudentInputSchema.shape.name.optional(),
    grade: StudentInputSchema.shape.grade.optional(),
    /** Thay toàn bộ ghi chú bằng giá trị gửi lên. */
    notes: StudentNotesSchema.optional(),
    archived: z.boolean().optional(),
  })
  .refine((patch) => Object.values(patch).some((value) => value !== undefined), {
    message: 'Cần ít nhất một trường để sửa.',
  })
export type StudentPatch = z.infer<typeof StudentPatchSchema>

/** Học sinh kèm số liệu hiển thị ở danh sách (F02). */
export const StudentSummarySchema = StudentSchema.extend({
  /** Số đề đã soạn cho em (mọi loại). */
  examCount: z.number().int().nonnegative(),
  /** Tỉ lệ đúng của đề đã chấm gần nhất; `null` nếu chưa chấm đề nào. */
  lastAccuracy: RatioSchema.nullable(),
  /** Đề gần nhất bị đánh giá Quá khó hoặc tỉ lệ đúng < 40%. */
  needsAttention: z.boolean(),
})
export type StudentSummary = z.infer<typeof StudentSummarySchema>
