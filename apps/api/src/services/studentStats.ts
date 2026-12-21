/** Số liệu hiển thị cạnh học sinh: số đề, tỉ lệ đúng đề đã chấm gần nhất, cờ cần chú ý (F02). */
import { examStats, type GradedExam, needsAttention } from '@dvs/core'
import type { Student } from '@dvs/shared'
import { and, eq, inArray } from 'drizzle-orm'
import type { Db } from '../db/client'
import { exams, gradings, questionResults, questions } from '../db/schema'

export interface StudentStats {
  examCount: number
  lastAccuracy: number | null
  needsAttention: boolean
}

export const EMPTY_STATS: StudentStats = { examCount: 0, lastAccuracy: null, needsAttention: false }

/** Đề đã chấm gần nhất của từng học sinh (theo `gradedAt`). */
async function latestGradedExams(
  db: Db,
  tutorId: string,
  studentIds: string[],
): Promise<Map<string, GradedExam>> {
  const graded = await db
    .select({
      studentId: exams.studentId,
      examId: exams.id,
      title: exams.title,
      gradingId: gradings.id,
      fit: gradings.fit,
      gradedAt: gradings.gradedAt,
    })
    .from(gradings)
    .innerJoin(exams, eq(gradings.examId, exams.id))
    .where(and(eq(exams.tutorId, tutorId), inArray(exams.studentId, studentIds)))

  const latest = new Map<string, (typeof graded)[number]>()
  for (const row of graded) {
    const current = latest.get(row.studentId)
    if (!current || row.gradedAt > current.gradedAt) latest.set(row.studentId, row)
  }
  const picked = [...latest.values()]
  if (picked.length === 0) return new Map()

  const [questionRows, resultRows] = await Promise.all([
    db
      .select({
        id: questions.id,
        examId: questions.examId,
        level: questions.level,
        skillId: questions.skillId,
      })
      .from(questions)
      .where(
        inArray(
          questions.examId,
          picked.map((row) => row.examId),
        ),
      ),
    db
      .select({
        gradingId: questionResults.gradingId,
        questionId: questionResults.questionId,
        status: questionResults.status,
      })
      .from(questionResults)
      .where(
        inArray(
          questionResults.gradingId,
          picked.map((row) => row.gradingId),
        ),
      ),
  ])

  const result = new Map<string, GradedExam>()
  for (const row of picked) {
    result.set(row.studentId, {
      exam: {
        id: row.examId,
        title: row.title,
        questions: questionRows.filter((q) => q.examId === row.examId),
      },
      grading: {
        gradedAt: row.gradedAt,
        fit: row.fit,
        results: resultRows.filter((r) => r.gradingId === row.gradingId),
      },
    })
  }
  return result
}

/** Tính số liệu cho một nhóm học sinh của cùng một gia sư bằng 3 truy vấn (không N+1). */
export async function computeStudentStats(
  db: Db,
  tutorId: string,
  students: readonly Pick<Student, 'id' | 'archivedAt'>[],
): Promise<Map<string, StudentStats>> {
  const stats = new Map<string, StudentStats>()
  if (students.length === 0) return stats
  const ids = students.map((s) => s.id)

  const examRows = await db
    .select({ studentId: exams.studentId })
    .from(exams)
    .where(and(eq(exams.tutorId, tutorId), inArray(exams.studentId, ids)))
  const counts = new Map<string, number>()
  for (const row of examRows) counts.set(row.studentId, (counts.get(row.studentId) ?? 0) + 1)

  const latest = await latestGradedExams(db, tutorId, ids)
  for (const student of students) {
    const graded = latest.get(student.id)
    stats.set(student.id, {
      examCount: counts.get(student.id) ?? 0,
      lastAccuracy: graded ? examStats(graded.exam, graded.grading).accuracy : null,
      needsAttention: needsAttention(student, graded),
    })
  }
  return stats
}
