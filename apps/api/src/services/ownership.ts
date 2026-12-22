/** Tra bản ghi theo đúng gia sư (R5). Của người khác hay không tồn tại đều trả 404 như nhau. */
import { and, eq } from 'drizzle-orm'
import type { Db } from '../db/client'
import { exams, reports, students } from '../db/schema'
import { notFound } from '../lib/errors'

export type StudentRow = typeof students.$inferSelect
export type ExamRow = typeof exams.$inferSelect
export type ReportRow = typeof reports.$inferSelect

export async function findStudent(db: Db, tutorId: string, id: string): Promise<StudentRow> {
  const [row] = await db
    .select()
    .from(students)
    .where(and(eq(students.id, id), eq(students.tutorId, tutorId)))
    .limit(1)
  if (!row) throw notFound('Không tìm thấy học sinh này.')
  return row
}

export async function findExam(db: Db, tutorId: string, id: string): Promise<ExamRow> {
  const [row] = await db
    .select()
    .from(exams)
    .where(and(eq(exams.id, id), eq(exams.tutorId, tutorId)))
    .limit(1)
  if (!row) throw notFound('Không tìm thấy đề này.')
  return row
}

export async function findReport(db: Db, tutorId: string, id: string): Promise<ReportRow> {
  const [row] = await db
    .select()
    .from(reports)
    .where(and(eq(reports.id, id), eq(reports.tutorId, tutorId)))
    .limit(1)
  if (!row) throw notFound('Không tìm thấy báo cáo này.')
  return row
}
