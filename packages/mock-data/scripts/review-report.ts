/**
 * Xuất mọi câu hỏi mẫu ra file Markdown (mỗi chủ đề một file) để rà soát toán học thủ công.
 *
 *   pnpm --filter @dvs/mock-data review -- --out=/duong/dan [--grade=6] [--topic=g6.luy-thua] [--hide-answers]
 *
 * `--hide-answers` bỏ đáp án, lời giải và mã lỗi để người rà soát tự giải trước rồi mới đối chiếu.
 * Mặc định ghi vào một thư mục tạm của hệ điều hành và in đường dẫn.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { getError, getSkill, getTopic } from '@dvs/curriculum'
import { type ChoiceLetter, GradeSchema, LEVEL_LABELS, QUESTION_TYPE_LABELS } from '@dvs/shared'
import { loadMockData, type MockQuestion } from '../src/index'

const LETTERS: readonly ChoiceLetter[] = ['A', 'B', 'C', 'D']

function choiceLine(question: MockQuestion, letter: ChoiceLetter, hideAnswers: boolean): string {
  const text = question.choices?.[LETTERS.indexOf(letter)] ?? ''
  if (hideAnswers) return `  ${letter}. ${text}`
  if (letter === question.answer) return `  ${letter}. ${text}  ✔`
  const errorId = question.distractors?.[letter]
  const label = errorId ? (getError(errorId)?.label ?? errorId) : 'không gắn lỗi'
  return `  ${letter}. ${text}  ← ${label}`
}

function describeQuestion(question: MockQuestion, hideAnswers: boolean): string {
  const skill = getSkill(question.skillId)?.title ?? question.skillId
  const header = [
    `## ${question.id}`,
    LEVEL_LABELS[question.level],
    QUESTION_TYPE_LABELS[question.type],
    skill,
  ].join(' · ')
  const lines = [header, question.text.trim()]
  if (question.type === 'mcq') {
    lines.push(...LETTERS.map((letter) => choiceLine(question, letter, hideAnswers)))
  }
  if (!hideAnswers) {
    if (question.type === 'essay') lines.push(`ĐÁP ÁN: ${question.answer.trim()}`)
    lines.push(`GIẢI: ${question.solution.trim()}`)
    if (question.target) lines.push(`NHẮM: ${question.target}`)
    if (question.figureId) lines.push(`HÌNH: ${question.figureId}`)
    if (question.mockVerifyMismatch) {
      lines.push(`KIỂM TRA CHÉO GIẢ LẬP LỆCH: ${question.mockVerifyAnswer ?? '(phương án nhiễu)'}`)
    }
  }
  return lines.join('\n')
}

function main(): void {
  const { values } = parseArgs({
    args: process.argv.slice(2).filter((arg) => arg !== '--'),
    options: {
      out: { type: 'string' },
      grade: { type: 'string' },
      topic: { type: 'string' },
      'hide-answers': { type: 'boolean', default: false },
    },
  })
  const grade = values.grade ? GradeSchema.parse(Number(values.grade)) : undefined
  const outDir = values.out ? resolve(values.out) : mkdtempSync(join(tmpdir(), 'dvs-review-'))
  mkdirSync(outDir, { recursive: true })

  const byTopic = new Map<string, MockQuestion[]>()
  for (const question of loadMockData().questions) {
    if (grade !== undefined && question.grade !== grade) continue
    if (values.topic && question.topicId !== values.topic) continue
    byTopic.set(question.topicId, [...(byTopic.get(question.topicId) ?? []), question])
  }

  let total = 0
  for (const [topicId, questions] of byTopic) {
    const title = `# ${topicId} – ${getTopic(topicId)?.title ?? topicId} (${questions.length} câu)`
    const blocks = questions.map((question) => describeQuestion(question, values['hide-answers']))
    writeFileSync(join(outDir, `${topicId}.md`), `${[title, ...blocks].join('\n\n')}\n`)
    total += questions.length
  }
  console.log(`Đã xuất ${total} câu thuộc ${byTopic.size} chủ đề vào ${outDir}`)
  if (total === 0) process.exitCode = 1
}

main()
