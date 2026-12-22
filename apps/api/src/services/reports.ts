/** Báo cáo tiến bộ cho phụ huynh (F10): số liệu bằng quy tắc, AI chỉ diễn đạt, chia sẻ bằng mã bí mật (R6). */
import { randomBytes, randomUUID } from 'node:crypto'
import { buildReportSummary, callName } from '@dvs/core'
import {
  type AddressTerm,
  type PublicReport,
  PublicReportSchema,
  type Report,
  type ReportCreate,
  type ReportPatch,
  ReportSchema,
  type ReportSummary,
} from '@dvs/shared'
import { and, desc, eq, isNull } from 'drizzle-orm'
import type { Db } from '../db/client'
import { reports } from '../db/schema'
import { badRequest, conflict, notFound } from '../lib/errors'
import type { AiCalls } from './aiCalls'
import { loadGradedRecords } from './examStore'
import { findReport, findStudent, type ReportRow, type StudentRow } from './ownership'
import { skillMapOf } from './students'

const DAY_MS = 24 * 60 * 60 * 1000
const DEFAULT_PERIOD_DAYS = 28
/** 18 byte ngẫu nhiên → đúng 24 ký tự base64url. */
const TOKEN_BYTES = 18

export const toReport = (row: ReportRow): Report => ReportSchema.parse(row)

export async function listReports(db: Db, tutorId: string, studentId: string): Promise<Report[]> {
  await findStudent(db, tutorId, studentId)
  const rows = await db
    .select()
    .from(reports)
    .where(and(eq(reports.tutorId, tutorId), eq(reports.studentId, studentId)))
    .orderBy(desc(reports.createdAt))
  return rows.map(toReport)
}

async function summarize(
  db: Db,
  tutorId: string,
  student: StudentRow,
  period: { start: number; end: number },
): Promise<ReportSummary> {
  const records = await loadGradedRecords(db, tutorId, [student.id])
  const mapUntil = (include: (gradedAt: number) => boolean) =>
    skillMapOf(records.filter(({ grading }) => include(grading.gradedAt)))
  return buildReportSummary({
    student: { id: student.id, name: callName(student.name), grade: student.grade },
    exams: records.map(({ exam, studentId }) => ({ ...exam, studentId })),
    gradings: records.map(({ exam, grading }) => ({ ...grading, examId: exam.id })),
    skillMapBefore: mapUntil((gradedAt) => gradedAt < period.start),
    skillMapAfter: mapUntil((gradedAt) => gradedAt <= period.end),
    period,
    analyses: records.flatMap(({ analysis }) => (analysis ? [analysis] : [])),
  })
}

export async function createReport(
  { db, aiCalls }: { db: Db; aiCalls: AiCalls },
  tutorId: string,
  studentId: string,
  input: ReportCreate & { addressTerm: AddressTerm },
): Promise<Report> {
  const student = await findStudent(db, tutorId, studentId)
  const now = Date.now()
  const end = input.periodEnd ?? now
  const start = input.periodStart ?? end - DEFAULT_PERIOD_DAYS * DAY_MS
  if (start > end) throw badRequest('Ngày bắt đầu phải trước ngày kết thúc.')
  const summary = await summarize(db, tutorId, student, { start, end })
  if (summary.examCount === 0) {
    throw conflict(
      'no_graded_exam',
      'Khoảng thời gian này chưa có đề nào được chấm. Chọn khoảng khác hoặc chấm đề trước.',
    )
  }
  const { output } = await aiCalls.run(tutorId, 'report', (provider) =>
    provider.writeParentMessage({
      summary,
      addressTerm: input.addressTerm,
      length: input.length,
    }),
  )
  const row: ReportRow = {
    id: randomUUID(),
    tutorId,
    studentId: student.id,
    periodStart: start,
    periodEnd: end,
    summary,
    message: output.message,
    shareToken: null,
    revokedAt: null,
    createdAt: now,
  }
  await db.insert(reports).values(row)
  return toReport(row)
}

/** Chia sẻ lại sau khi thu hồi luôn sinh mã mới, nên liên kết đã thu hồi không bao giờ sống lại. */
function shareFields(current: ReportRow, patch: ReportPatch) {
  if (patch.revoke && current.shareToken) return { revokedAt: current.revokedAt ?? Date.now() }
  if (patch.share && (!current.shareToken || current.revokedAt !== null)) {
    return { shareToken: randomBytes(TOKEN_BYTES).toString('base64url'), revokedAt: null }
  }
  return {}
}

export async function updateReport(
  db: Db,
  tutorId: string,
  id: string,
  patch: ReportPatch,
): Promise<Report> {
  const current = await findReport(db, tutorId, id)
  // Chỉ ghi các cột thật sự đổi: ghi lại cả bản ghi thì lưu tin nhắn cùng lúc với thu hồi sẽ làm
  // liên kết đã thu hồi sống lại.
  const changes = {
    ...(patch.message === undefined ? {} : { message: patch.message }),
    ...(patch.plan === undefined ? {} : { summary: { ...current.summary, plan: patch.plan } }),
    ...shareFields(current, patch),
  }
  if (Object.keys(changes).length > 0) {
    await db
      .update(reports)
      .set(changes)
      .where(and(eq(reports.id, id), eq(reports.tutorId, tutorId)))
  }
  return toReport(await findReport(db, tutorId, id))
}

/** Báo cáo theo mã chia sẻ. Chỉ chép từng trường được phép ra ngoài (R6), không trả nguyên bản ghi. */
export async function loadPublicReport(db: Db, token: string): Promise<PublicReport> {
  const [row] = await db
    .select()
    .from(reports)
    .where(and(eq(reports.shareToken, token), isNull(reports.revokedAt)))
    .limit(1)
  if (!row) throw notFound('Báo cáo này không còn được chia sẻ hoặc liên kết chưa đúng.')
  const { summary } = row
  return PublicReportSchema.parse({
    displayName: callName(summary.displayName),
    grade: summary.grade,
    periodStart: summary.periodStart,
    periodEnd: summary.periodEnd,
    examCount: summary.examCount,
    accuracyStart: summary.accuracyStart,
    accuracyEnd: summary.accuracyEnd,
    filledSkills: summary.filledSkills,
    practicingSkills: summary.practicingSkills,
    gapSkills: summary.gapSkills,
    skillCounts: summary.skillCounts,
    plan: summary.plan,
    message: row.message,
    createdAt: row.createdAt,
  })
}
