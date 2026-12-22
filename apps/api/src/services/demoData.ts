/** Xóa và tạo lại dữ liệu của tài khoản demo; dùng chung cho `pnpm db:seed` và POST /api/demo/reset. */
import { eq } from 'drizzle-orm'
import type { Db } from '../db/client'
import * as schema from '../db/schema'
import { buildDemoRecords } from './demoRecords'

export interface DemoCounts {
  students: number
  exams: number
  reports: number
}

/**
 * Chỉ đụng tới bản ghi có `tutorId` này. Đề, câu hỏi, kết quả, phân tích, báo cáo bị xóa dây chuyền theo
 * học sinh. `ai_usage` được giữ lại để khôi phục dữ liệu không xóa luôn hạn mức gọi AI (R7).
 */
export async function resetDemoData(
  db: Db,
  tutorId: string,
  now: number = Date.now(),
): Promise<DemoCounts> {
  // Dựng xong hết rồi mới mở transaction: dữ liệu mẫu hỏng thì dữ liệu cũ vẫn còn nguyên.
  const records = await buildDemoRecords({ tutorId, now })
  await db.transaction(async (tx) => {
    await tx.delete(schema.students).where(eq(schema.students.tutorId, tutorId))
    await tx.delete(schema.customErrors).where(eq(schema.customErrors.tutorId, tutorId))
    await tx.insert(schema.students).values(records.students)
    await tx.insert(schema.exams).values(records.exams)
    await tx.insert(schema.questions).values(records.questions)
    await tx.insert(schema.gradings).values(records.gradings)
    await tx.insert(schema.questionResults).values(records.questionResults)
    await tx.insert(schema.analyses).values(records.analyses)
    await tx.insert(schema.verifications).values(records.verifications)
    await tx.insert(schema.reports).values(records.reports)
  })
  return {
    students: records.students.length,
    exams: records.exams.length,
    reports: records.reports.length,
  }
}
