/** Xóa và tạo lại dữ liệu của tài khoản demo; dùng chung cho `pnpm db:seed` và POST /api/demo/reset. */
import { DEFAULT_ADDRESS_TERM } from '@dvs/shared'
import { eq } from 'drizzle-orm'
import { runBatch } from '../db/batch'
import type { Db } from '../db/client'
import * as schema from '../db/schema'
import { DEMO_NAME } from './demo'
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
  await runBatch(db, [
    // Khách dùng thử có thể đã đổi tên hoặc xưng hô ở trang Cài đặt.
    db
      .update(schema.user)
      .set({ name: DEMO_NAME, addressTerm: DEFAULT_ADDRESS_TERM, updatedAt: new Date(now) })
      .where(eq(schema.user.id, tutorId)),
    db.delete(schema.students).where(eq(schema.students.tutorId, tutorId)),
    db.delete(schema.customErrors).where(eq(schema.customErrors.tutorId, tutorId)),
    db.insert(schema.students).values(records.students),
    db.insert(schema.exams).values(records.exams),
    db.insert(schema.questions).values(records.questions),
    db.insert(schema.gradings).values(records.gradings),
    db.insert(schema.questionResults).values(records.questionResults),
    db.insert(schema.analyses).values(records.analyses),
    db.insert(schema.verifications).values(records.verifications),
    db.insert(schema.reports).values(records.reports),
  ])
  return {
    students: records.students.length,
    exams: records.exams.length,
    reports: records.reports.length,
  }
}
