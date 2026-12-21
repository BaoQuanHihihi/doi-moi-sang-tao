/**
 * @dvs/curriculum – mục lục Toán THCS lớp 6–9 (GDPT 2018, sách Kết nối tri thức),
 * bộ kỹ năng và kho lỗi thường gặp. Dữ liệu tĩnh, bất biến, tra cứu O(1).
 */
import { buildCurriculum } from './build'
import { GRADE_6 } from './grades/grade6'
import { GRADE_7 } from './grades/grade7'
import { GRADE_8 } from './grades/grade8'
import { GRADE_9 } from './grades/grade9'
import type { CommonError, Curriculum, Grade, Skill, Topic } from './types'

export type { CommonError, Curriculum, Grade, Skill, Topic } from './types'

const GRADES = [GRADE_6, GRADE_7, GRADE_8, GRADE_9] as const
const DATA = buildCurriculum(GRADES)

/** Danh sách phẳng mọi chủ đề, theo lớp rồi theo thứ tự sách. */
export const TOPICS: readonly Topic[] = DATA.topics
/** Danh sách phẳng mọi kỹ năng. */
export const SKILLS: readonly Skill[] = DATA.skills
/** Danh sách phẳng mọi lỗi thường gặp. */
export const COMMON_ERRORS: readonly CommonError[] = DATA.errors

const topicById = new Map(TOPICS.map((topic) => [topic.id, topic]))
const skillById = new Map(SKILLS.map((skill) => [skill.id, skill]))
const errorById = new Map(COMMON_ERRORS.map((error) => [error.id, error]))
const errorsBySkill = groupBy(COMMON_ERRORS, (error) => error.skillId)

const CURRICULUM: Curriculum = Object.freeze({
  grades: Object.freeze(
    GRADES.map(({ grade }) =>
      Object.freeze({ grade, topics: TOPICS.filter((topic) => topic.grade === grade) }),
    ),
  ) as Curriculum['grades'],
})

const EMPTY: readonly never[] = Object.freeze([])

function groupBy<T>(items: readonly T[], key: (item: T) => string): Map<string, readonly T[]> {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const list = groups.get(key(item))
    if (list) list.push(item)
    else groups.set(key(item), [item])
  }
  return new Map([...groups].map(([id, list]) => [id, Object.freeze(list)]))
}

/** Toàn bộ chương trình: lớp → chủ đề → kỹ năng (cho GET /api/curriculum). */
export function getCurriculum(): Curriculum {
  return CURRICULUM
}

/** Các chủ đề của một lớp, theo thứ tự sách. */
export function getTopicsByGrade(grade: Grade): readonly Topic[] {
  return CURRICULUM.grades.find((entry) => entry.grade === grade)?.topics ?? EMPTY
}

export function getTopic(id: string): Topic | undefined {
  return topicById.get(id)
}

export function getSkill(id: string): Skill | undefined {
  return skillById.get(id)
}

/** Lỗi thường gặp theo mã (ví dụ để đọc nhãn của phương án nhiễu). */
export function getError(id: string): CommonError | undefined {
  return errorById.get(id)
}

/** Kỹ năng của một chủ đề; mảng rỗng nếu không có chủ đề đó. */
export function getSkillsByTopic(topicId: string): readonly Skill[] {
  return topicById.get(topicId)?.skills ?? EMPTY
}

/** Lỗi thường gặp của một kỹ năng; mảng rỗng nếu không có. */
export function getErrorsBySkill(skillId: string): readonly CommonError[] {
  return errorsBySkill.get(skillId) ?? EMPTY
}

/** Lỗi thường gặp của mọi kỹ năng trong một chủ đề, theo thứ tự kỹ năng. */
export function getErrorsByTopic(topicId: string): readonly CommonError[] {
  return getSkillsByTopic(topicId).flatMap((skill) => getErrorsBySkill(skill.id))
}

/** Mã kỹ năng có trong chương trình hay không (dùng để kiểm tra đề do AI sinh). */
export function isValidSkillId(id: string): boolean {
  return skillById.has(id)
}
