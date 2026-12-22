/** Bản nháp của trình soạn đề (F03): logic thuần, không đụng tới giao diện. */
import {
  type Curriculum,
  EXAM_MAX_QUESTIONS,
  EXAM_MIN_QUESTIONS,
  type GeneratedExamKind,
  type GenerateExamRequestInput,
  type Grade,
  type Level,
  type Mix,
  mixTotal,
  type QuestionType,
  SkillIdSchema,
  type Topic,
} from '@dvs/shared'

export interface ExamDraft {
  /** `null` = theo loại đề được gợi ý. */
  kind: GeneratedExamKind | null
  grade: Grade
  /** Kỹ năng đã chọn ở mọi lớp; đổi lớp qua lại không mất phần đã chọn. */
  skillIds: readonly string[]
  customTopic: string
  /** `null` = theo cơ cấu gợi ý (F04). */
  mix: Mix | null
  focusText: string
  requestText: string
  deep: boolean
}

export type StepId = 'kind' | 'content' | 'mix' | 'options'

/** Bước chưa xong và lời nhắc cần hiện ở bước đó. */
export interface DraftIssue {
  step: StepId
  message: string
}

type Grades = Curriculum['grades']

export const topicsOfGrade = (grades: Grades, grade: Grade): readonly Topic[] =>
  grades.find((entry) => entry.grade === grade)?.topics ?? []

/** `?skills=` là các mã cách nhau bằng dấu phẩy; mã sai dạng bị bỏ. */
export function parseSkillsParam(value: string | undefined): string[] {
  const ids = (value ?? '').split(',').filter((id) => SkillIdSchema.safeParse(id).success)
  return [...new Set(ids)]
}

export const skillsOfGrade = (skillIds: readonly string[], grade: Grade): string[] =>
  skillIds.filter((id) => id.startsWith(`g${grade}.`))

/** Lớp có nhiều kỹ năng được chọn nhất; bằng nhau thì ưu tiên lớp của em. */
export function gradeOfSkills(skillIds: readonly string[], fallback: Grade): Grade {
  const count = (grade: Grade) => skillsOfGrade(skillIds, grade).length
  return ([6, 7, 8, 9] as const).reduce(
    (best, grade) => (count(grade) > count(best) ? grade : best),
    fallback,
  )
}

export function createDraft(studentGrade: Grade, skillIds: readonly string[]): ExamDraft {
  return {
    // Vào từ "Soạn đề lấp lỗ hổng": đã biết em hổng chỗ nào nên là đề luyện.
    kind: skillIds.length > 0 ? 'practice' : null,
    grade: gradeOfSkills(skillIds, studentGrade),
    skillIds,
    customTopic: '',
    mix: null,
    focusText: '',
    requestText: '',
    deep: false,
  }
}

export type TopicState = 'none' | 'some' | 'all'

export function topicState(topic: Topic, skillIds: readonly string[]): TopicState {
  const picked = topic.skills.filter((skill) => skillIds.includes(skill.id)).length
  if (picked === 0) return 'none'
  return picked === topic.skills.length ? 'all' : 'some'
}

/** Chọn hoặc bỏ một nhóm kỹ năng (một kỹ năng, hoặc cả chủ đề). */
export function toggleSkills(
  current: readonly string[],
  ids: readonly string[],
  selected: boolean,
): string[] {
  const rest = current.filter((id) => !ids.includes(id))
  return selected ? [...rest, ...ids] : rest
}

/** Chủ đề của lớp đang chọn có ít nhất một kỹ năng được chọn. */
export const pickedTopics = (topics: readonly Topic[], skillIds: readonly string[]) =>
  topics.filter((topic) => topicState(topic, skillIds) !== 'none')

export function changeCount(mix: Mix, type: QuestionType, level: Level, delta: number): Mix {
  const next = Math.max(0, mix[type][level] + delta)
  const changed = { ...mix, [type]: { ...mix[type], [level]: next } }
  return mixTotal(changed) > EXAM_MAX_QUESTIONS ? mix : changed
}

export const levelTotal = (mix: Mix, level: Level) => mix.mcq[level] + mix.essay[level]

/** Việc còn thiếu, theo thứ tự bước; rỗng nghĩa là soạn được. */
export function draftIssues(draft: ExamDraft, topics: readonly Topic[], mix: Mix): DraftIssue[] {
  const total = mixTotal(mix)
  const hasContent = pickedTopics(topics, draft.skillIds).length > 0 || draft.customTopic.trim()
  return [
    ...(hasContent
      ? []
      : [
          {
            step: 'content' as const,
            message: 'Chọn ít nhất một chủ đề, hoặc nhập nội dung khác.',
          },
        ]),
    ...(total >= EXAM_MIN_QUESTIONS && total <= EXAM_MAX_QUESTIONS
      ? []
      : [
          {
            step: 'mix' as const,
            message: `Một đề cần từ ${EXAM_MIN_QUESTIONS} đến ${EXAM_MAX_QUESTIONS} câu, hiện có ${total} câu.`,
          },
        ]),
  ]
}

interface RequestContext {
  studentId: string
  kind: GeneratedExamKind
  mix: Mix
  topics: readonly Topic[]
  fileIds: string[]
}

/** Dữ liệu gửi `POST /exams/generate`. Chọn trọn mọi chủ đề thì không cần liệt kê kỹ năng. */
export function toRequest(draft: ExamDraft, context: RequestContext): GenerateExamRequestInput {
  const { topics, ...rest } = context
  const picked = pickedTopics(topics, draft.skillIds)
  const isWhole = picked.every((topic) => topicState(topic, draft.skillIds) === 'all')
  const customTopic = draft.customTopic.trim()
  const focusText = draft.focusText.trim()
  const requestText = draft.requestText.trim()
  return {
    ...rest,
    gradeOfContent: draft.grade,
    topicIds: picked.map((topic) => topic.id),
    skillIds: isWhole
      ? []
      : picked.flatMap((topic) =>
          topic.skills.map((skill) => skill.id).filter((id) => draft.skillIds.includes(id)),
        ),
    deep: draft.deep,
    ...(customTopic ? { customTopic } : {}),
    ...(focusText ? { focusText } : {}),
    ...(requestText ? { requestText } : {}),
  }
}
