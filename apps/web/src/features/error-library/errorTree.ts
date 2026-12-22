/** Cây kho lỗi (F12): chủ đề → kỹ năng → lỗi, tìm và lọc (logic thuần). */
import { searchItems } from '@dvs/core'
import type { Curriculum, ErrorList, Grade } from '@dvs/shared'

export interface LibraryError {
  id: string
  skillId: string
  label: string
  wrongExample?: string | undefined
  tip?: string | undefined
  /** Lỗi riêng của gia sư, xóa được. */
  isCustom: boolean
}

export interface ErrorSkill {
  id: string
  title: string
  errors: readonly LibraryError[]
}

export interface ErrorTopic {
  id: string
  title: string
  grade: Grade
  skills: readonly ErrorSkill[]
}

export interface ErrorFilter {
  query: string
  grade: Grade | null
}

/** Lỗi riêng đứng trước lỗi chuẩn trong từng kỹ năng. */
export function buildErrorTree(
  grades: Curriculum['grades'],
  { common, custom }: ErrorList,
): ErrorTopic[] {
  const all: LibraryError[] = [
    ...custom.map((error) => ({ ...error, isCustom: true })),
    ...common.map((error) => ({ ...error, isCustom: false })),
  ]
  return grades.flatMap(({ grade, topics }) =>
    topics.map(({ id, title, skills }) => ({
      id,
      title,
      grade,
      skills: skills.map((skill) => ({
        id: skill.id,
        title: skill.title,
        errors: all.filter((error) => error.skillId === skill.id),
      })),
    })),
  )
}

/** Tìm trong lỗi, cách nhắc và cả tên kỹ năng, chủ đề chứa nó; nhánh không còn lỗi nào thì bỏ. */
export function filterErrorTree(
  tree: readonly ErrorTopic[],
  { query, grade }: ErrorFilter,
): readonly ErrorTopic[] {
  const ofGrade = grade === null ? tree : tree.filter((topic) => topic.grade === grade)
  if (query.trim() === '') return ofGrade
  const entries = ofGrade.flatMap((topic) =>
    topic.skills.flatMap((skill) => skill.errors.map((error) => ({ topic, skill, error }))),
  )
  const found = new Set(
    searchItems(entries, query, ({ topic, skill, error }) =>
      [error.label, error.wrongExample, error.tip, skill.title, topic.title].join(' '),
    ).map(({ error }) => error),
  )
  return ofGrade
    .map((topic) => ({
      ...topic,
      skills: topic.skills
        .map((skill) => ({ ...skill, errors: skill.errors.filter((error) => found.has(error)) }))
        .filter(({ errors }) => errors.length > 0),
    }))
    .filter(({ skills }) => skills.length > 0)
}

export const errorsOf = (topic: ErrorTopic): LibraryError[] =>
  topic.skills.flatMap(({ errors }) => errors)

export const countErrors = (tree: readonly ErrorTopic[]): number =>
  tree.reduce((sum, topic) => sum + errorsOf(topic).length, 0)
