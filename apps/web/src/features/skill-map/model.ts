/** Suy ra những gì bản đồ kỹ năng cần vẽ từ dữ liệu API (logic thuần). */
import { computeSkillMap } from '@dvs/core'
import type { Grade, ResultStatus, SkillMap, SkillStatus } from '@dvs/shared'

export type MapTopic = SkillMap['topics'][number]
export type MapSkill = MapTopic['skills'][number]
export type MapAttempt = MapSkill['history'][number]

export interface MapFilter {
  /** `null` = mọi lớp. */
  grade: Grade | null
  /** `null` = mọi chủ đề. */
  topicId: string | null
}

export const isTested = (topic: MapTopic): boolean =>
  topic.skills.some((skill) => skill.history.length > 0)

/** Các lớp có mặt trên bản đồ, tăng dần. */
export const gradesOf = (topics: readonly MapTopic[]): Grade[] =>
  [...new Set(topics.map((topic) => topic.grade))].sort((a, b) => a - b)

/** Lọc theo lớp, chủ đề; chủ đề đã có bài làm lên trước, còn lại giữ thứ tự chương trình. */
export function visibleTopics(
  topics: readonly MapTopic[],
  { grade, topicId }: MapFilter,
): MapTopic[] {
  const shown = topics.filter(
    (topic) =>
      (grade === null || topic.grade === grade) && (topicId === null || topic.topicId === topicId),
  )
  return [...shown.filter(isTested), ...shown.filter((topic) => !isTested(topic))]
}

/**
 * Kết quả từng đề, cũ → mới. Trạng thái kỹ năng tính theo đề (F09): một đề chỉ "đúng" khi mọi câu của
 * kỹ năng đó đều đúng, nên dãy dấu trên ô cũng phải gộp theo đề mới khớp với dấu mộc.
 */
export function examOutcomes(history: readonly MapAttempt[]): ResultStatus[] {
  const byExam = new Map<string, ResultStatus[]>()
  for (const { examId, status } of history) {
    byExam.set(examId, [...(byExam.get(examId) ?? []), status])
  }
  return [...byExam.values()].map((statuses) => {
    if (statuses.includes('wrong')) return 'wrong'
    return statuses.includes('skipped') ? 'skipped' : 'correct'
  })
}

export interface LatestChange {
  examId: string
  gradedAt: number
  /** Kỹ năng vừa đổi trạng thái → trạng thái trước đó. */
  previous: ReadonlyMap<string, SkillStatus>
}

/** Đề chấm gần nhất đã làm đổi những ô nào; tính lại trạng thái khi chưa có đề đó. */
export function latestChange(topics: readonly MapTopic[]): LatestChange | null {
  const skills = topics.flatMap((topic) => topic.skills)
  const latest = skills
    .flatMap((skill) => skill.history)
    .reduce<MapAttempt | null>(
      (best, attempt) => (best && best.gradedAt >= attempt.gradedAt ? best : attempt),
      null,
    )
  if (!latest) return null
  const before = computeSkillMap(
    skills.flatMap(({ skillId, history }) =>
      history
        .filter((attempt) => attempt.examId !== latest.examId)
        .map(({ examId, gradedAt, status }) => ({ examId, gradedAt, status, skillId })),
    ),
  )
  const previous = new Map(
    skills.flatMap(({ skillId, status }): [string, SkillStatus][] => {
      const old = before.get(skillId)?.status ?? 'untested'
      return old === status ? [] : [[skillId, old]]
    }),
  )
  return { examId: latest.examId, gradedAt: latest.gradedAt, previous }
}
