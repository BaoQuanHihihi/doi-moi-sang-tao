/** Câu lệnh chấm bài từ ảnh (F14): AI chỉ đề xuất, gia sư duyệt trước khi lưu. */
import { getError, getSkill } from '@dvs/curriculum'
import { ERROR_ID_PATTERN, type PhotoGradeInput, type PhotoGradeQuestion } from '@dvs/shared'
import { bullets, compact, joinSections, levelLabel, type Prompt } from './common'

const LETTERS = ['A', 'B', 'C', 'D'] as const

const PHOTO_SYSTEM = joinSections([
  [
    'Bạn là giáo viên Toán THCS ở Việt Nam, chấm bài làm viết tay của học sinh qua ảnh chụp.',
    'Đối chiếu bài làm với đáp án, lời giải và các phương án nhiễu, rồi ĐỀ XUẤT kết quả cho từng câu; gia sư sẽ duyệt lại.',
    'Bạn trả về đúng một đối tượng JSON theo schema đã cho, mỗi câu trong đề một phần tử trong items.',
  ],
  [
    'YÊU CẦU',
    ...bullets([
      'status: "correct" (đúng), "wrong" (sai) hoặc "skipped" (bỏ trống, không thấy bài làm).',
      'chosenOption (chỉ trắc nghiệm): chữ cái học sinh đã khoanh hoặc ghi.',
      'wrongStep: bước làm sai ĐẦU TIÊN, trích ngắn từ bài làm (chỉ khi sai).',
      'reason: nguyên nhân sai ngắn gọn; ưu tiên gọi đúng tên lỗi thường gặp nếu khớp phương án nhiễu.',
      'confidence: độ tin cậy 0–1; thấp (≤ 0,5) khi chữ khó đọc, ảnh mờ, bị che hoặc không chắc đã thấy đúng câu.',
      'Không thấy bài làm của câu nào thì status "skipped", confidence thấp và reason "Không thấy bài làm trong ảnh".',
      'Đúng kết quả nhưng lập luận sai: status "wrong" và nêu rõ ở wrongStep.',
      'Không bịa nội dung không có trong ảnh.',
    ]),
  ],
])

function distractorLabel(value: string | null | undefined): string | undefined {
  if (!value) return undefined
  if (ERROR_ID_PATTERN.test(value)) return getError(value)?.label ?? value
  return value
}

function questionBlock(question: PhotoGradeQuestion): string[] {
  const skill = getSkill(question.skillId)?.title ?? question.skillId
  const lines = [
    `### Câu ${question.position + 1} (questionId: ${question.id}) · ${question.type === 'mcq' ? 'trắc nghiệm' : 'tự luận'} · ${levelLabel(question.level)} · ${skill}`,
    `Đề: ${compact(question.text, 1200)}`,
  ]
  if (question.choices) {
    lines.push(...question.choices.map((choice, index) => `${LETTERS[index]}. ${choice}`))
  }
  lines.push(`Đáp án: ${question.answer}`, `Lời giải: ${compact(question.solution, 600)}`)
  const traps = LETTERS.flatMap((letter) => {
    const label = distractorLabel(question.distractors?.[letter])
    return label ? [`${letter} – ${label}`] : []
  })
  if (traps.length > 0) lines.push(`Phương án nhiễu: ${traps.join('; ')}`)
  return lines
}

export function photoGradePrompt(input: PhotoGradeInput): Prompt {
  const user = joinSections([
    [`Có ${input.images.length} ảnh bài làm gửi kèm. Đề gồm ${input.questions.length} câu:`],
    ...[...input.questions].sort((a, b) => a.position - b.position).map(questionBlock),
  ])
  return { system: PHOTO_SYSTEM, user }
}
