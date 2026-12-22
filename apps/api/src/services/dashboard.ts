/** Trang tổng quan của gia sư (F15): thẻ số liệu, học sinh cần chú ý, đề chưa chấm. */
import { needsAttention, newlyFilledSkillIds } from '@dvs/core'
import type { Grade } from '@dvs/shared'
import { and, asc, eq, isNull } from 'drizzle-orm'
import type { Db } from '../db/client'
import { students } from '../db/schema'
import { type ExamListItem, type GradedRecord, listExams, loadGradedRecords } from './examStore'
import type { StudentRow } from './ownership'
import { skillMapOf } from './students'

const DAY_MS = 24 * 60 * 60 * 1000
const VN_OFFSET_MS = 7 * 60 * 60 * 1000
const INACTIVE_DAYS = 14
const FILLED_WINDOW_DAYS = 30
/** 01/01/1970 là thứ Năm, nên thứ Hai gần nhất trước đó cách 3 ngày. */
const EPOCH_DAYS_SINCE_MONDAY = 3

/** 0 giờ thứ Hai tuần này theo giờ Việt Nam. */
export function startOfVietnamWeek(now: number): number {
  const day = Math.floor((now + VN_OFFSET_MS) / DAY_MS)
  const daysSinceMonday = (day + EPOCH_DAYS_SINCE_MONDAY) % 7
  return (day - daysSinceMonday) * DAY_MS - VN_OFFSET_MS
}

export type AttentionReason = 'too_hard' | 'low_accuracy' | 'inactive'

export interface AttentionItem {
  student: { id: string; name: string; grade: Grade; avatarColor: string }
  reasons: AttentionReason[]
  /** Lúc soạn đề gần nhất; `null` nếu chưa có đề nào. */
  lastExamAt: number | null
}

function attentionOf(
  student: StudentRow,
  exams: readonly ExamListItem[],
  graded: readonly GradedRecord[],
  now: number,
): AttentionItem[] {
  const latest = graded.at(-1)
  const lastExamAt = exams[0]?.createdAt ?? null
  // Em mới thêm chưa có đề thì tính từ ngày tạo hồ sơ, để không báo động ngay hôm đầu.
  const inactive = now - (lastExamAt ?? student.createdAt) >= INACTIVE_DAYS * DAY_MS
  const struggling = needsAttention(student, latest)
  const reasons: AttentionReason[] = [
    ...(struggling
      ? [latest?.grading.fit === 'hard' ? ('too_hard' as const) : ('low_accuracy' as const)]
      : []),
    ...(inactive ? ['inactive' as const] : []),
  ]
  if (reasons.length === 0) return []
  const { id, name, grade, avatarColor } = student
  return [{ student: { id, name, grade, avatarColor }, reasons, lastExamAt }]
}

function filledSince(graded: readonly GradedRecord[], since: number): number {
  const before = skillMapOf(graded.filter(({ grading }) => grading.gradedAt < since))
  return newlyFilledSkillIds(before, skillMapOf(graded)).length
}

export async function getDashboard(db: Db, tutorId: string, now: number = Date.now()) {
  // Học sinh đã lưu trữ không tính vào tổng quan.
  const active = await db
    .select()
    .from(students)
    .where(and(eq(students.tutorId, tutorId), isNull(students.archivedAt)))
    .orderBy(asc(students.createdAt))
  const activeIds = new Set(active.map((student) => student.id))
  const [allExams, graded] = await Promise.all([
    listExams(db, tutorId),
    loadGradedRecords(db, tutorId, [...activeIds]),
  ])
  const exams = allExams.filter((exam) => activeIds.has(exam.studentId))
  const gradedOf = (id: string) => graded.filter((record) => record.studentId === id)
  const weekStart = startOfVietnamWeek(now)
  const filledFrom = now - FILLED_WINDOW_DAYS * DAY_MS
  const gradingSeconds = graded.map(({ grading }) => grading.durationSec)

  return {
    stats: {
      studentCount: active.length,
      examsThisWeek: exams.filter((exam) => exam.createdAt >= weekStart).length,
      averageGradingSec:
        gradingSeconds.length > 0
          ? Math.round(
              gradingSeconds.reduce((sum, value) => sum + value, 0) / gradingSeconds.length,
            )
          : null,
      skillsFilled30Days: active.reduce(
        (sum, student) => sum + filledSince(gradedOf(student.id), filledFrom),
        0,
      ),
    },
    attention: active.flatMap((student) =>
      attentionOf(
        student,
        exams.filter((exam) => exam.studentId === student.id),
        gradedOf(student.id),
        now,
      ),
    ),
    ungradedExams: exams.filter((exam) => exam.graded === null),
  }
}
