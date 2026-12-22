/** Suy ra thông tin hiển thị từ bản đồ lỗ hổng và danh sách đề (logic thuần). */
import type { ExamListItem, Grade, SkillMap, StudentSummary } from '@dvs/shared'
import { gradeOfSkills, skillsOfGrade } from '@/features/compose/draft'
import { searchText } from '@/lib/format'

type SkillEntry = SkillMap['topics'][number]['skills'][number]

export interface SkillGap {
  skillId: string
  title: string
  topicTitle: string
  /** Số lần sai hoặc bỏ trống trên tổng số lần làm. */
  missed: number
  attempts: number
  lastAt: number
}

function toGap(skill: SkillEntry, topicTitle: string): SkillGap {
  return {
    skillId: skill.skillId,
    title: skill.title,
    topicTitle,
    missed: skill.history.filter((attempt) => attempt.status !== 'correct').length,
    attempts: skill.history.length,
    lastAt: skill.history.at(-1)?.gradedAt ?? 0,
  }
}

/** Kỹ năng đang hổng, hổng nặng nhất trước: sai nhiều lần hơn, rồi tỉ lệ sai cao hơn, rồi mới sai gần đây. */
export function rankGaps(map: SkillMap): SkillGap[] {
  return map.topics
    .flatMap((topic) =>
      topic.skills
        .filter((skill) => skill.status === 'gap')
        .map((skill) => toGap(skill, topic.title)),
    )
    .sort(
      (a, b) =>
        b.missed - a.missed || b.missed / b.attempts - a.missed / a.attempts || b.lastAt - a.lastAt,
    )
}

export interface GapSelection {
  skillIds: string[]
  grade: Grade
  /** Kỹ năng đang hổng ở lớp khác, phải soạn đề riêng. */
  otherCount: number
}

/** Kỹ năng chọn sẵn cho đề lấp lỗ hổng: một đề chỉ lấy nội dung của một lớp, nên lấy lớp em hổng nhiều nhất. */
export function selectGaps(gaps: readonly SkillGap[], studentGrade: Grade): GapSelection {
  const gapIds = gaps.map((gap) => gap.skillId)
  const grade = gradeOfSkills(gapIds, studentGrade)
  const skillIds = skillsOfGrade(gapIds, grade)
  return { skillIds, grade, otherCount: gapIds.length - skillIds.length }
}

/** Tỉ lệ đúng các đề đã chấm của từng em, cũ → mới (cho sparkline). */
export function accuracyByStudent(
  exams: readonly ExamListItem[],
): ReadonlyMap<string, readonly number[]> {
  const sorted = exams
    .flatMap(({ studentId, graded }) => (graded ? [{ studentId, graded }] : []))
    .sort((a, b) => a.graded.gradedAt - b.graded.gradedAt)
  const series = new Map<string, number[]>()
  for (const { studentId, graded } of sorted) {
    series.set(studentId, [...(series.get(studentId) ?? []), graded.accuracy])
  }
  return series
}

/** Đề được chấm gần nhất. */
export function latestGraded(exams: readonly ExamListItem[]): ExamListItem | undefined {
  return exams.reduce<ExamListItem | undefined>(
    (latest, exam) =>
      exam.graded && exam.graded.gradedAt > (latest?.graded?.gradedAt ?? -1) ? exam : latest,
    undefined,
  )
}

/** Tìm theo tên, gõ không dấu cũng được; `grade: null` = mọi lớp. */
export function filterStudents<T extends Pick<StudentSummary, 'name' | 'grade'>>(
  students: readonly T[],
  { query, grade }: { query: string; grade: number | null },
): T[] {
  const needle = searchText(query.trim())
  return students.filter(
    (student) =>
      (grade === null || student.grade === grade) && searchText(student.name).includes(needle),
  )
}
