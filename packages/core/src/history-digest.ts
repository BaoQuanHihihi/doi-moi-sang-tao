import { getError, getSkill, getTopic } from '@dvs/curriculum'
import { FIT_LABELS, HISTORY_DIGEST_MAX, LEVEL_LABELS, RESULT_STATUS_LABELS } from '@dvs/shared'
import { formatDayMonth } from './format'
import { sortLatestFirst } from './graded'
import { examStats } from './stats'
import type { GradedExam, ResultRef } from './types'

/** Số đề đã chấm gần nhất đưa vào tóm tắt. */
const DIGEST_EXAM_COUNT = 2
const NO_NOTE = 'Không ghi chú'
const ELLIPSIS = '…'

const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim()

/** Tên chủ đề của đề (từ mục lục, cộng "nội dung khác"); thiếu thì dùng tiêu đề đề. */
export function topicLabelOf(exam: GradedExam['exam']): string {
  const labels = (exam.topicIds ?? []).map((id) => getTopic(id)?.title ?? id)
  if (exam.customTopic) labels.push(exam.customTopic)
  return labels.length > 0 ? labels.join(', ') : exam.title
}

/** Ghi chú của một câu: ghi chú gia sư gõ, rồi tên lỗi chuẩn đã chọn, rồi "Không ghi chú". */
function noteOf(result: (ResultRef & { note?: string; errorId?: string }) | undefined): string {
  const note = result?.note ? oneLine(result.note) : ''
  if (note) return note
  const errorLabel = result?.errorId ? getError(result.errorId)?.label : undefined
  return errorLabel ?? NO_NOTE
}

/** Nối các dòng; quá `max` ký tự thì bỏ các dòng cuối (không cắt giữa dòng) và thêm "…". */
function joinWithin(lines: readonly string[], max: number): string {
  const full = lines.join('\n')
  if (full.length <= max) return full
  const budget = max - ELLIPSIS.length - 1
  const kept: string[] = []
  let length = 0
  for (const line of lines) {
    const next = length + (kept.length > 0 ? 1 : 0) + line.length
    if (next > budget) break
    kept.push(line)
    length = next
  }
  if (kept.length === 0) return `${full.slice(0, max - ELLIPSIS.length)}${ELLIPSIS}`
  return `${kept.join('\n')}\n${ELLIPSIS}`
}

function describeExam({ exam, grading, analysis }: GradedExam): string[] {
  const stats = examStats(exam, grading)
  const fit = grading.fit ? FIT_LABELS[grading.fit] : 'chưa nhận xét'
  const resultByQuestion = new Map(grading.results.map((r) => [r.questionId, r]))
  const lines = [
    `Đề ngày ${formatDayMonth(grading.gradedAt)} (${topicLabelOf(exam)}): đúng ${stats.correct}/${stats.total}, gia sư nhận xét: ${fit}.`,
  ]
  for (const question of exam.questions) {
    const result = resultByQuestion.get(question.id)
    const skill = getSkill(question.skillId)?.title ?? question.skillId
    lines.push(
      `  - [${LEVEL_LABELS[question.level]}] ${skill} → ${RESULT_STATUS_LABELS[result?.status ?? 'skipped']}. Ghi chú: ${noteOf(result)}`,
    )
  }
  if (analysis?.overview) lines.push(`  Nhận định trước đó: ${oneLine(analysis.overview)}`)
  return lines
}

/**
 * Tóm tắt hai đề đã chấm gần nhất (mới nhất trước) thành văn bản tiếng Việt cho câu lệnh AI,
 * dài tối đa `HISTORY_DIGEST_MAX` (4500) ký tự. Quá dài thì bỏ bớt các dòng cuối, đề mới nhất
 * được giữ trước. Không có đề nào thì trả chuỗi rỗng.
 */
export function historyDigest(gradedExams: readonly GradedExam[]): string {
  const lines = sortLatestFirst(gradedExams).slice(0, DIGEST_EXAM_COUNT).flatMap(describeExam)
  return joinWithin(lines, HISTORY_DIGEST_MAX)
}
