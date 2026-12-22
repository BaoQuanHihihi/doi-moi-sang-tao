/** Câu lệnh phân tích lỗi sau khi chấm (F08), port từ `buildAnalysisPrompt` của bản thử. */
import { getSkill, getTopic } from '@dvs/curriculum'
import {
  type AnalyzeInput,
  type AnalyzeItem,
  EXAM_KIND_LABELS,
  FIT_LABELS,
  RESULT_STATUS_LABELS,
} from '@dvs/shared'
import { bullets, compact, joinSections, levelLabel, notesLines, type Prompt } from './common'

const NO_NOTE = 'Không ghi chú'

const ANALYZE_SYSTEM = joinSections([
  [
    'Bạn là giáo viên Toán THCS giàu kinh nghiệm ở Việt Nam. Hãy phân tích kết quả làm bài của một học sinh cho gia sư, CHỈ dựa trên dữ liệu được cung cấp.',
    'Bạn trả về đúng một đối tượng JSON theo schema đã cho.',
  ],
  [
    'YÊU CẦU',
    ...bullets([
      'overview: 2–4 câu – em mạnh, yếu ở đâu, trình độ so với đề.',
      'patterns: tối đa 4 lỗi LẶP LẠI cụ thể (mỗi ý dưới 20 từ); không có lỗi lặp lại thì để mảng rỗng.',
      'nextSuggestion: 2–3 câu – đề kế tiếp nên chỉnh độ khó và dạng bài ra sao. Phụ huynh có thể đọc mục này: chỉ nói về kiến thức và cách luyện, KHÔNG nhắc tới ghi chú hồ sơ, thái độ hay hoàn cảnh của em.',
      'items: mỗi câu trong mục CHI TIẾT một nhận xét 1 câu (questionId đúng mã câu).',
      `Câu có ghi chú "${NO_NOTE}" thì chỉ nhận xét theo đúng/sai và nói rõ là chưa đủ thông tin để biết nguyên nhân.`,
      'Không bịa nguyên nhân, không suy diễn quá dữ liệu. Tiếng Việt, ngắn gọn, thực tế, giọng đồng nghiệp góp ý.',
      'Công thức (nếu cần) viết LaTeX trong $...$.',
    ]),
  ],
])

function skillTitle(item: AnalyzeItem): string {
  return item.skillTitle ?? getSkill(item.skillId)?.title ?? item.skillId
}

function needsDetail(item: AnalyzeItem): boolean {
  return item.status !== 'correct' || item.note !== undefined
}

function detailLines(item: AnalyzeItem): string[] {
  const head = [
    `Câu ${item.position + 1} (mã ${item.questionId})`,
    levelLabel(item.level),
    skillTitle(item),
    RESULT_STATUS_LABELS[item.status],
    `ghi chú: ${item.note ? compact(item.note, 300) : NO_NOTE}`,
  ].join(' | ')
  const lines = [`- ${head}`]
  if (item.text) lines.push(`  Đề: ${compact(item.text, 240)}`)
  if (item.answer) lines.push(`  Đáp án đúng: ${compact(item.answer, 120)}`)
  if (item.chosenOption) lines.push(`  Em chọn: ${item.chosenOption}`)
  if (item.errorLabel) lines.push(`  Lỗi gia sư chọn: ${item.errorLabel}`)
  return lines
}

export function analyzePrompt(input: AnalyzeInput): Prompt {
  const correct = input.results.filter((item) => item.status === 'correct').length
  const details = input.results.filter(needsDetail).flatMap(detailLines)
  const plainCorrect = input.results
    .filter((item) => !needsDetail(item))
    .map((item) => String(item.position + 1))
  const topics = input.topicIds.map((id) => getTopic(id)?.title ?? id).join('; ')
  const minutes =
    input.durationSec !== undefined
      ? ` Thời gian chấm: ${Math.round(input.durationSec / 60)} phút.`
      : ''

  const user = joinSections([
    [
      `HỌC SINH: ${input.student.displayName}, lớp ${input.student.grade}.`,
      'GHI CHÚ HỒ SƠ CỦA GIA SƯ:',
      ...notesLines(input.student.notes),
    ],
    [
      `ĐỀ: ${input.examTitle}${topics ? ` · ${topics}` : ''} · ${EXAM_KIND_LABELS[input.kind]}.`,
      `Gia sư nhận xét độ vừa sức: ${FIT_LABELS[input.fit]}.${minutes}`,
      `KẾT QUẢ: đúng ${correct}/${input.results.length} câu.${plainCorrect.length > 0 ? ` Các câu đúng, không ghi chú: ${plainCorrect.join(', ')}.` : ''}`,
    ],
    [
      'CHI TIẾT CÁC CÂU SAI, BỎ TRỐNG HOẶC CÓ GHI CHÚ:',
      ...(details.length > 0
        ? details
        : ['- (không có: em làm đúng mọi câu và gia sư không ghi chú)']),
    ],
  ])
  return { system: ANALYZE_SYSTEM, user }
}
