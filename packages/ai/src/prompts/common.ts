/**
 * Mảnh câu lệnh dùng chung. Mọi hàm ở đây là hàm thuần: cùng đầu vào → cùng chuỗi.
 * Dữ liệu chương trình (chủ đề, kỹ năng, lỗi) là hằng tĩnh của packages/curriculum.
 */
import {
  type CommonError,
  getErrorsBySkill,
  getSkill,
  getSkillsByTopic,
  getTopic,
  getTopicsByGrade,
  type Skill,
} from '@dvs/curriculum'
import {
  type Grade,
  LEVEL_LABELS,
  type Level,
  type Mix,
  type QuestionType,
  type StudentNotes,
} from '@dvs/shared'

/** Câu lệnh gửi cho AI: phần hệ thống và phần người dùng. */
export interface Prompt {
  readonly system: string
  readonly user: string
}

/** Quy tắc trình bày toán học chung (docs/01 F03, docs/05 §3). */
export const MATH_STYLE_RULES: readonly string[] = [
  'Viết tiếng Việt có dấu, văn phong sách giáo khoa Việt Nam.',
  String.raw`Mọi công thức, biểu thức, số đo viết LaTeX trong cặp $...$ (mỗi công thức một cặp $; không dùng $$, \( \) hay \[ \]).`,
  String.raw`Chỉ dùng lệnh KaTeX cơ bản: \frac, \sqrt, ^, _, \cdot, \times, \div, \pm, \le, \ge, \ne, \approx, \left( \right), \{ \}, \angle, \widehat, \triangle, \perp, \parallel, \overrightarrow, \overline, \text, \begin{cases}…\end{cases}, \Rightarrow, \Leftrightarrow. Không dùng gói mở rộng, màu, \usepackage.`,
  'Số thập phân dùng dấu phẩy; trong LaTeX viết 2{,}5 (không viết 2.5).',
]

export function bullets(lines: readonly string[], indent = ''): string[] {
  return lines.map((line) => `${indent}- ${line}`)
}

/** Gộp khoảng trắng và cắt bớt ở ranh giới từ (thêm "…") để câu lệnh không phình to. */
export function compact(text: string, max: number): string {
  const single = text.replace(/\s+/g, ' ').trim()
  if (single.length <= max) return single
  const cut = single.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut.slice(0, max - 1)).trimEnd()}…`
}

export function levelLabel(level: Level): string {
  return LEVEL_LABELS[level].toLowerCase()
}

const NOTE_LABELS: Readonly<Record<keyof StudentNotes, string>> = {
  level: 'Mức học hiện tại',
  commonMistakes: 'Lỗi hay mắc',
  attitude: 'Thái độ khi học',
  goal: 'Mục tiêu và thời hạn',
}

/** Ghi chú hồ sơ (F02) thành các dòng; không có ghi chú thì nói rõ. */
export function notesLines(notes: StudentNotes): string[] {
  const lines = (Object.keys(NOTE_LABELS) as (keyof StudentNotes)[])
    .map((key) => [NOTE_LABELS[key], notes[key]?.trim()] as const)
    .filter((entry): entry is readonly [string, string] => Boolean(entry[1]))
    .map(([label, value]) => `${label}: ${compact(value, 500)}`)
  return lines.length > 0 ? bullets(lines) : ['- (gia sư chưa ghi chú)']
}

export function hasNotes(notes: StudentNotes): boolean {
  return Object.values(notes).some((value) => Boolean(value?.trim()))
}

/** Tên các chủ đề (bỏ mã không có trong chương trình). */
export function topicTitles(topicIds: readonly string[]): string[] {
  return topicIds.flatMap((id) => {
    const topic = getTopic(id)
    return topic ? [topic.title] : []
  })
}

/** Mô tả nội dung ra đề: chủ đề theo mục lục và/hoặc "Nội dung khác". */
export function contentLabel(topicIds: readonly string[], customTopic?: string): string {
  const parts = topicTitles(topicIds)
  if (customTopic) parts.push(`Nội dung khác: ${compact(customTopic, 300)}`)
  return parts.join('; ')
}

export interface SkillScope {
  readonly gradeOfContent: Grade
  readonly topicIds: readonly string[]
  readonly skillIds: readonly string[]
}

/**
 * Kỹ năng hợp lệ của đề: kỹ năng gia sư chọn; nếu không chọn thì mọi kỹ năng của các chủ đề;
 * nếu chỉ có "Nội dung khác" thì mọi kỹ năng của lớp đó.
 */
export function allowedSkills(scope: SkillScope): Skill[] {
  const picked = scope.skillIds.flatMap((id) => {
    const skill = getSkill(id)
    return skill ? [skill] : []
  })
  if (picked.length > 0) return picked
  const fromTopics = scope.topicIds.flatMap((id) => [...getSkillsByTopic(id)])
  if (fromTopics.length > 0) return fromTopics
  return getTopicsByGrade(scope.gradeOfContent).flatMap((topic) => [...topic.skills])
}

export function skillLines(skills: readonly Skill[]): string[] {
  return bullets(skills.map((skill) => `${skill.id}: ${skill.title}`))
}

const MAX_ERROR_LINES = 80

/** Lỗi thường gặp của các kỹ năng (để làm phương án nhiễu và gắn errorId). */
export function errorsOf(skills: readonly Skill[]): CommonError[] {
  return skills.flatMap((skill) => [...getErrorsBySkill(skill.id)]).slice(0, MAX_ERROR_LINES)
}

export function errorLines(errors: readonly CommonError[]): string[] {
  return bullets(
    errors.map((error) => `${error.id}: ${error.label} (ví dụ sai: ${error.wrongExample})`),
  )
}

const TYPE_PART_LABELS: Readonly<Record<QuestionType, string>> = {
  mcq: 'trắc nghiệm, type "mcq"',
  essay: 'tự luận, type "essay"',
}

function levelBreakdown(counts: Mix[QuestionType]): string {
  const levels: readonly Level[] = ['easy', 'medium', 'hard']
  return levels
    .filter((level) => counts[level] > 0)
    .map((level) => `${counts[level]} ${levelLabel(level)}`)
    .join(', ')
}

function partTotal(counts: Mix[QuestionType]): number {
  return counts.easy + counts.medium + counts.hard
}

/** Các dòng mô tả cơ cấu: "Phần trắc nghiệm: 4 câu (2 dễ, 1 trung bình, 1 khó)". */
export function mixLines(mix: Mix): string[] {
  const types: readonly QuestionType[] = ['mcq', 'essay']
  return bullets(
    types
      .filter((type) => partTotal(mix[type]) > 0)
      .map(
        (type) =>
          `Phần ${TYPE_PART_LABELS[type]}: ${partTotal(mix[type])} câu (${levelBreakdown(mix[type])}).`,
      ),
  )
}

/** Các loại câu có mặt trong cơ cấu. */
export function typesOf(mix: Mix): QuestionType[] {
  const types: readonly QuestionType[] = ['mcq', 'essay']
  return types.filter((type) => partTotal(mix[type]) > 0)
}

export function joinSections(sections: readonly (readonly string[])[]): string {
  return sections
    .filter((lines) => lines.length > 0)
    .map((lines) => lines.join('\n'))
    .join('\n\n')
}

const REMINDER_ISSUES_MAX = 8

/** Lời nhắc thêm vào câu lệnh khi gọi lại vì kết quả lần trước sai định dạng hoặc sai quy tắc. */
export function formatReminder(issues: readonly string[]): string {
  const shown = issues.slice(0, REMINDER_ISSUES_MAX)
  return joinSections([
    [
      'LƯU Ý: KẾT QUẢ LẦN TRƯỚC KHÔNG DÙNG ĐƯỢC vì:',
      ...bullets(shown.length > 0 ? shown : ['không đúng schema JSON đã cho']),
    ],
    [
      'Hãy trả lại TOÀN BỘ kết quả từ đầu: đúng một đối tượng JSON theo schema, sửa hết các lỗi trên.',
    ],
  ])
}
