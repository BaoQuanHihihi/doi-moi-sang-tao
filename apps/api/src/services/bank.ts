/** Ngân hàng câu hỏi (F11): câu trong mọi đề của gia sư, cộng kho câu mẫu với tài khoản demo. */
import { randomUUID } from 'node:crypto'
import { mixOfQuestions } from '@dvs/core'
import { getSkill, getTopic } from '@dvs/curriculum'
import { loadMockData, type MockQuestion, normalizeQuestionText } from '@dvs/mock-data'
import type { BankQuery, ComposeExam, Distractors, Grade, Level, QuestionType } from '@dvs/shared'
import { asc, desc, eq } from 'drizzle-orm'
import { runBatch } from '../db/batch'
import type { Db } from '../db/client'
import { exams, questions } from '../db/schema'
import { AppError } from '../lib/errors'
import { sampleFigure } from './figures'
import { findStudent } from './ownership'

export interface BankItem {
  id: string
  /** `exam` = câu từ đề của gia sư; `sample` = câu mẫu (chỉ tài khoản demo thấy). */
  source: 'exam' | 'sample'
  type: QuestionType
  level: Level
  skillId: string
  skillTitle: string
  topicId: string
  topicTitle: string
  grade: Grade
  target: string | null
  text: string
  choices: string[] | null
  answer: string
  solution: string
  distractors: Distractors | null
  hasFigure: boolean
  figureSvg: string | null
}

/** `figureSvg` tính sau, chỉ cho các câu thật sự trả về. */
type Candidate = Omit<BankItem, 'figureSvg'> & { figure: () => string | null }

export interface BankScope {
  tutorId: string
  /** Tài khoản demo thấy thêm câu mẫu. */
  includeSamples: boolean
}

type Content = Omit<
  Candidate,
  'skillTitle' | 'topicId' | 'topicTitle' | 'grade' | 'hasFigure' | 'figure'
>

function withTags(
  content: Content,
  figure: { exists: boolean; load: () => string | null },
): Candidate[] {
  const skill = getSkill(content.skillId)
  const topic = skill ? getTopic(skill.topicId) : undefined
  if (!skill || !topic) return []
  return [
    {
      ...content,
      skillTitle: skill.title,
      topicId: topic.id,
      topicTitle: topic.title,
      grade: topic.grade,
      hasFigure: figure.exists,
      figure: figure.load,
    },
  ]
}

function fromSample(question: MockQuestion): Candidate[] {
  const { id, type, level, skillId, target, text, answer, solution } = question
  return withTags(
    {
      ...{ id, type, level, skillId, target, text, answer, solution },
      source: 'sample',
      choices: question.choices ?? null,
      distractors: question.distractors ?? null,
    },
    { exists: question.figureId !== undefined, load: () => sampleFigure(id) },
  )
}

async function candidates(db: Db, scope: BankScope): Promise<Candidate[]> {
  const rows = await db
    .select({ question: questions })
    .from(questions)
    .innerJoin(exams, eq(questions.examId, exams.id))
    .where(eq(exams.tutorId, scope.tutorId))
    .orderBy(desc(exams.createdAt), asc(questions.position))
  const own = rows.flatMap(({ question }) => {
    const { id, type, level, skillId, target, text, choices, answer, solution, distractors } =
      question
    return withTags(
      {
        ...{ id, type, level, skillId, target, text, choices, answer, solution, distractors },
        source: 'exam',
      },
      { exists: question.figureSvg !== null, load: () => question.figureSvg },
    )
  })
  return scope.includeSamples ? [...own, ...loadMockData().questions.flatMap(fromSample)] : own
}

/** Bỏ dấu và viết thường để tìm "phuong trinh" ra "Phương trình". */
function searchable(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

function matcher(query: BankQuery): (item: Candidate) => boolean {
  const words = searchable(query.q ?? '')
    .split(' ')
    .filter(Boolean)
  return (item) => {
    if (query.grade && item.grade !== query.grade) return false
    if (query.level && item.level !== query.level) return false
    if (query.type && item.type !== query.type) return false
    if (query.topicId && item.topicId !== query.topicId) return false
    if (query.skillId && item.skillId !== query.skillId) return false
    if (query.hasFigure !== undefined && item.hasFigure !== query.hasFigure) return false
    if (words.length === 0) return true
    const haystack = searchable(`${item.text} ${item.skillTitle} ${item.topicTitle}`)
    return words.every((word) => haystack.includes(word))
  }
}

/** Cùng một câu có thể nằm trong nhiều đề (và trong kho mẫu): giữ bản đầu tiên, tức bản mới nhất. */
function uniqueByText(items: readonly Candidate[]): Candidate[] {
  const byText = new Map<string, Candidate>()
  for (const item of items) {
    const key = normalizeQuestionText(item.text)
    if (!byText.has(key)) byText.set(key, item)
  }
  return [...byText.values()]
}

export async function searchBank(
  db: Db,
  scope: BankScope,
  query: BankQuery,
): Promise<{ items: BankItem[]; total: number }> {
  const found = uniqueByText((await candidates(db, scope)).filter(matcher(query)))
  const page = found.slice(query.offset, query.offset + query.limit)
  return {
    items: page.map(({ figure, ...item }) => ({ ...item, figureSvg: figure() })),
    total: found.length,
  }
}

/** Ghép đề từ ngân hàng: sao chép câu nên sửa đề mới không ảnh hưởng câu gốc. */
export async function composeExam(db: Db, scope: BankScope, input: ComposeExam): Promise<string> {
  const student = await findStudent(db, scope.tutorId, input.studentId)
  const byId = new Map((await candidates(db, scope)).map((item) => [item.id, item]))
  const picked = input.questionIds.flatMap((id) => byId.get(id) ?? [])
  if (picked.length !== input.questionIds.length) {
    throw new AppError(404, 'not_found', 'Có câu không còn trong ngân hàng. Tải lại rồi chọn lại.')
  }
  const examId = randomUUID()
  await runBatch(db, [
    db.insert(exams).values({
      id: examId,
      tutorId: scope.tutorId,
      studentId: student.id,
      kind: 'composed',
      title: input.title,
      gradeOfContent: Math.max(...picked.map((item) => item.grade)) as Grade,
      topicIds: [...new Set(picked.map((item) => item.topicId))],
      skillIds: [...new Set(picked.map((item) => item.skillId))],
      mix: mixOfQuestions(picked),
      attachments: [],
      rationale: [],
      suggestionReasons: [],
      provider: null,
      model: null,
      createdAt: Date.now(),
    }),
    db.insert(questions).values(
      picked.map((item, position) => ({
        id: randomUUID(),
        examId,
        position,
        type: item.type,
        level: item.level,
        skillId: item.skillId,
        target: item.target,
        text: item.text,
        choices: item.choices,
        answer: item.answer,
        solution: item.solution,
        distractors: item.distractors,
        figureSvg: item.figure(),
        sourceQuestionId: item.id,
      })),
    ),
  ])
  return examId
}
