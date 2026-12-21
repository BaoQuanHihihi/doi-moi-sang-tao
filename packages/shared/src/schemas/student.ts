import { z } from 'zod'
import { STUDENT_NAME_MAX, STUDENT_NOTE_MAX } from '../constants'
import { GradeSchema, IdSchema, TimestampSchema } from './common'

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
