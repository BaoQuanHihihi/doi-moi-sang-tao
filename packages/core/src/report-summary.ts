import { getSkill, SKILLS } from '@dvs/curriculum'
import type {
  AnalysisOutput,
  Grading,
  ReportSummary,
  SkillRef,
  SkillStatus,
  Student,
} from '@dvs/shared'
import { type SkillState, summarizeSkillMap } from './skill-map'
import { examStats } from './stats'
import type { QuestionRef, ResultRef } from './types'

/** Bản đồ kỹ năng ở một thời điểm; chỉ cần trạng thái. */
export type SkillMapLike = ReadonlyMap<string, Pick<SkillState, 'status'>>

/** Khoảng thời gian của báo cáo, mili giây, gồm cả hai đầu. */
export interface ReportPeriod {
  start: number
  end: number
}

/** Phần của `Exam` cần để tổng hợp báo cáo. */
export interface ReportExam {
  id: string
  studentId: string
  questions: readonly Pick<QuestionRef, 'id'>[]
}

/** Phần của `Grading` cần để tổng hợp báo cáo. */
export interface ReportGrading {
  examId: string
  gradedAt: number
  results: readonly ResultRef[]
}

export interface BuildReportSummaryInput {
  student: Pick<Student, 'id' | 'name' | 'grade'>
  exams: readonly ReportExam[]
  gradings: readonly ReportGrading[]
  /** Bản đồ ngay trước đầu kỳ (chỉ tính các lần chấm có `gradedAt` < `period.start`). */
  skillMapBefore: SkillMapLike
  /** Bản đồ cuối kỳ (chỉ tính các lần chấm có `gradedAt` ≤ `period.end`). */
  skillMapAfter: SkillMapLike
  period: ReportPeriod
  /** Các bản phân tích đã lưu, để lấy kế hoạch tuần tới; không có thì `plan` là `null`. */
  analyses?: readonly (Pick<AnalysisOutput, 'nextSuggestion'> & {
    examId: string
    createdAt?: number
  })[]
}

/** Số đề tối thiểu để so sánh tỉ lệ đúng đầu kỳ với cuối kỳ. */
const MIN_EXAMS_FOR_TREND = 2

/** Kỹ năng đã "qua" trong mắt phụ huynh. */
const isFilledOrSolid = (status: SkillStatus | undefined): boolean =>
  status === 'filled' || status === 'solid'

/** Mã kỹ năng mới chuyển sang Đã lấp/Vững giữa hai thời điểm. */
export function newlyFilledSkillIds(before: SkillMapLike, after: SkillMapLike): string[] {
  return [...after]
    .filter(
      ([id, { status }]) => isFilledOrSolid(status) && !isFilledOrSolid(before.get(id)?.status),
    )
    .map(([id]) => id)
}

/** Thứ tự kỹ năng theo mục lục (lớp → chủ đề → kỹ năng); mã lạ xếp cuối. */
const SKILL_ORDER = new Map(SKILLS.map((skill, index) => [skill.id, index]))

function toSkillRefs(skillIds: Iterable<string>): SkillRef[] {
  return [...skillIds]
    .sort(
      (a, b) =>
        (SKILL_ORDER.get(a) ?? Number.MAX_SAFE_INTEGER) -
          (SKILL_ORDER.get(b) ?? Number.MAX_SAFE_INTEGER) || a.localeCompare(b),
    )
    .map((skillId) => ({ skillId, title: getSkill(skillId)?.title ?? skillId }))
}

function skillsWithStatus(map: SkillMapLike, status: SkillStatus): SkillRef[] {
  return toSkillRefs([...map].filter(([, state]) => state.status === status).map(([id]) => id))
}

/**
 * Tổng hợp số liệu báo cáo phụ huynh (F10) bằng quy tắc. Đây là nguồn số liệu DUY NHẤT của
 * tin nhắn: AI chỉ được diễn đạt lại, không được thêm con số nào ngoài kết quả này.
 *
 * - `examCount`: số đề của học sinh được chấm trong kỳ.
 * - Tỉ lệ đúng đầu/cuối kỳ: của đề chấm sớm nhất và muộn nhất trong kỳ; cần ≥ 2 đề, nếu không
 *   cả hai là `null` (một đề đơn lẻ không nói lên xu hướng).
 * - `filledSkills`: kỹ năng cuối kỳ là Đã lấp/Vững mà trước kỳ chưa phải.
 * - `skillCounts`: số kỹ năng theo trạng thái cuối kỳ; "chưa kiểm tra" luôn 0 vì không biết tổng.
 * - `displayName` lấy từ `student.name`: gia sư cần nhập tên gọi chứ không phải họ tên đầy đủ (R6).
 */
export function buildReportSummary(input: BuildReportSummaryInput): ReportSummary {
  const { student, period } = input
  if (period.start > period.end) {
    throw new RangeError('Khoảng thời gian báo cáo không hợp lệ: ngày bắt đầu sau ngày kết thúc.')
  }

  const examsById = new Map(
    input.exams.filter((exam) => exam.studentId === student.id).map((exam) => [exam.id, exam]),
  )
  const gradedBefore = input.gradings
    .filter((grading) => examsById.has(grading.examId) && grading.gradedAt <= period.end)
    .sort((a, b) => a.gradedAt - b.gradedAt)
  const inPeriod = gradedBefore.filter((grading) => grading.gradedAt >= period.start)

  const accuracyOf = (grading: (typeof inPeriod)[number]): number | null => {
    const exam = examsById.get(grading.examId)
    return exam ? examStats(exam, grading).accuracy : null
  }
  const [first] = inPeriod
  const last = inPeriod[inPeriod.length - 1]
  const hasTrend =
    inPeriod.length >= MIN_EXAMS_FOR_TREND && first !== undefined && last !== undefined

  return {
    displayName: student.name.replace(/\s+/g, ' ').trim(),
    grade: student.grade,
    periodStart: period.start,
    periodEnd: period.end,
    examCount: inPeriod.length,
    accuracyStart: hasTrend ? accuracyOf(first) : null,
    accuracyEnd: hasTrend ? accuracyOf(last) : null,
    filledSkills: toSkillRefs(newlyFilledSkillIds(input.skillMapBefore, input.skillMapAfter)),
    practicingSkills: skillsWithStatus(input.skillMapAfter, 'filling'),
    gapSkills: skillsWithStatus(input.skillMapAfter, 'gap'),
    skillCounts: summarizeSkillMap(input.skillMapAfter),
    plan: latestPlan(input.analyses ?? [], gradedBefore),
  }
}

/** Kế hoạch từ `nextSuggestion` của bản phân tích mới nhất (theo đề chấm muộn nhất, rồi theo lúc phân tích). */
function latestPlan(
  analyses: NonNullable<BuildReportSummaryInput['analyses']>,
  graded: readonly Pick<Grading, 'examId' | 'gradedAt'>[],
): string | null {
  const gradedAtByExam = new Map(graded.map((g) => [g.examId, g.gradedAt]))
  let best: { plan: string; gradedAt: number; createdAt: number } | undefined
  for (const analysis of analyses) {
    const gradedAt = gradedAtByExam.get(analysis.examId)
    const plan = analysis.nextSuggestion.trim()
    if (gradedAt === undefined || plan === '') continue
    const candidate = { plan, gradedAt, createdAt: analysis.createdAt ?? 0 }
    if (
      !best ||
      candidate.gradedAt > best.gradedAt ||
      (candidate.gradedAt === best.gradedAt && candidate.createdAt >= best.createdAt)
    ) {
      best = candidate
    }
  }
  return best?.plan ?? null
}
