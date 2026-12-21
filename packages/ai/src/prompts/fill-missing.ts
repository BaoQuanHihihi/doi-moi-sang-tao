/**
 * Câu lệnh xin bổ sung các câu còn thiếu (F03): chỉ viết phần thiếu, kèm danh sách câu đã có để
 * không trùng. Bỏ lịch sử, đính kèm và câu đã giao để tiết kiệm token (như bản thử).
 */
import {
  type GeneratedQuestion,
  type GenerateExamInput,
  type Mix,
  mixTotal,
  QUESTION_TYPE_LABELS,
} from '@dvs/shared'
import { bullets, compact, joinSections, levelLabel, mixLines, type Prompt } from './common'
import { EXAM_SYSTEM, skillAndErrorSections, studentAndContentLines } from './generate-exam'

const EXISTING_TEXT_MAX = 100

export function fillMissingPrompt(
  input: GenerateExamInput,
  missing: Mix,
  existing: readonly GeneratedQuestion[],
): Prompt {
  const tutor: string[] = []
  if (input.focusText) tutor.push(`GIA SƯ MUỐN TẬP TRUNG: ${compact(input.focusText, 500)}`)
  if (input.requestText) tutor.push(`YÊU CẦU CỦA GIA SƯ: ${compact(input.requestText, 2000)}`)

  const user = joinSections([
    studentAndContentLines(input),
    tutor,
    ...skillAndErrorSections(input),
    [
      'CÁC CÂU ĐÃ CÓ TRONG ĐỀ (không lặp lại ý tưởng hay số liệu):',
      ...bullets(
        existing.map(
          (question) =>
            `[${QUESTION_TYPE_LABELS[question.type]} · ${levelLabel(question.level)} · ${question.skillId}] ${compact(question.text, EXISTING_TEXT_MAX)}`,
        ),
      ),
    ],
    [
      `ĐỀ CÒN THIẾU ${mixTotal(missing)} CÂU. Chỉ viết đúng các câu còn thiếu dưới đây, không viết lại câu đã có:`,
      ...mixLines(missing),
      '- Trắc nghiệm viết trước, mỗi phần từ dễ đến khó.',
    ],
  ])
  return { system: EXAM_SYSTEM, user }
}
