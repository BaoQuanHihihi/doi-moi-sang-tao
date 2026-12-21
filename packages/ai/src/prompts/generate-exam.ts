/**
 * Câu lệnh soạn đề (F03), port từ `buildPrompt` của bản thử; định dạng `@@` được thay bằng
 * structured output nên câu lệnh chỉ mô tả ý nghĩa từng trường.
 */
import { getSkill } from '@dvs/curriculum'
import { EXAM_KIND_LABELS, type GenerateExamInput, mixTotal } from '@dvs/shared'
import {
  allowedSkills,
  bullets,
  compact,
  contentLabel,
  errorLines,
  errorsOf,
  joinSections,
  MATH_STYLE_RULES,
  mixLines,
  notesLines,
  type Prompt,
  skillLines,
} from './common'

const RECENT_TEXT_MAX = 120
const ATTACHMENT_TEXT_MAX = 3000

/** Phần hệ thống dùng chung cho soạn đề và xin bổ sung câu. */
export const EXAM_SYSTEM = joinSections([
  [
    'Bạn là giáo viên Toán THCS giàu kinh nghiệm ở Việt Nam, soạn đề luyện cho MỘT học sinh theo chương trình GDPT 2018 (sách Kết nối tri thức với cuộc sống).',
    'Bạn trả về đúng một đối tượng JSON theo schema đã cho.',
  ],
  [
    'QUY TẮC RA ĐỀ',
    ...bullets([
      'Đúng phạm vi kiến thức của lớp được yêu cầu, không dùng kiến thức của lớp trên.',
      'Dễ: 1 bước, áp dụng trực tiếp. Trung bình: 2–3 bước. Khó: nhiều bước hoặc kết hợp kiến thức, vẫn vừa sức học sinh khá của lớp đó, số liệu gọn.',
      'Mỗi câu một dạng bài khác nhau; bài thực tế dùng bối cảnh gần gũi với học sinh Việt Nam.',
      'Tự giải lại từng câu và kiểm tra đáp án. Không ra câu thiếu dữ kiện, mơ hồ hoặc có nhiều đáp án đúng.',
      'Không có hình vẽ: bài hình học mô tả bằng lời đủ dữ kiện, không viết "hình bên" hay "như hình vẽ".',
    ]),
  ],
  ['QUY TẮC TRÌNH BÀY', ...bullets(MATH_STYLE_RULES)],
  [
    'Ý NGHĨA CÁC TRƯỜNG CỦA MỘT CÂU',
    ...bullets([
      'type: "mcq" (trắc nghiệm) hoặc "essay" (tự luận). level: "easy", "medium" hoặc "hard".',
      'skillId: đúng một mã trong KỸ NĂNG HỢP LỆ, là kỹ năng chính mà câu kiểm tra.',
      'target: lỗ hổng cụ thể mà câu nhắm tới (tối đa 15 từ, văn bản thường), hoặc null nếu là câu thường.',
      'text: đề bài (Markdown + LaTeX), không đánh số câu; câu trắc nghiệm không chép phương án vào text.',
      'choices (chỉ trắc nghiệm): đúng 4 phương án theo thứ tự A, B, C, D, không ghi "A." ở đầu; đúng MỘT phương án đúng; 3 phương án nhiễu là kết quả của lỗi sai thường gặp, độ dài tương đương; không dùng "cả A và B" hay "tất cả đều đúng".',
      'answer: trắc nghiệm ghi đúng một chữ cái A, B, C hoặc D; tự luận ghi đáp án cuối ngắn gọn (nhiều ý thì "a) …; b) …").',
      'solution: lời giải ngắn, tối đa 4 dòng, chỉ các bước chính, không chép lại đề; trắc nghiệm 1–2 dòng.',
      'distractors (chỉ trắc nghiệm): với MỖI phương án sai, ghi errorId của lỗi thường gặp sinh ra phương án đó (chọn trong LỖI THƯỜNG GẶP); không có lỗi phù hợp thì ghi mô tả lỗi ngắn (tối đa 12 từ) hoặc null. Không ghi cho phương án đúng.',
      'Câu tự luận không có choices và distractors.',
    ]),
  ],
])

function kindLines(input: GenerateExamInput): string[] {
  if (input.kind === 'diagnostic') {
    return [
      `LOẠI ĐỀ: ${EXAM_KIND_LABELS.diagnostic} – giúp gia sư thấy em mạnh, yếu ở kỹ năng nào: trải đều các kỹ năng chính, mỗi câu một kỹ năng khác nhau (nếu đủ kỹ năng), không cài bẫy riêng.`,
    ]
  }
  return [
    `LOẠI ĐỀ: ${EXAM_KIND_LABELS.practice} – đúng trình độ hiện tại, dựa trên ghi chú hồ sơ, kết quả các đề trước và kỹ năng đang hổng.`,
  ]
}

function directionNote(shift: number | undefined): string | undefined {
  if (shift === undefined || shift === 0) return undefined
  const steps = Math.abs(shift)
  return shift < 0
    ? `Hệ thống đã giảm độ khó ${steps} bậc so với mức cân bằng.`
    : `Hệ thống đã tăng độ khó ${steps} bậc so với mức cân bằng.`
}

function difficultyLines(input: GenerateExamInput): string[] {
  const reasons = [...input.suggestionReasons]
  const note = directionNote(input.suggestionShift)
  if (note) reasons.push(note)
  if (input.kind === 'diagnostic' || reasons.length === 0) return []
  return ['LÝ DO CỦA CƠ CẤU ĐỘ KHÓ (quy tắc của hệ thống, gia sư đã duyệt):', ...bullets(reasons)]
}

function historyLines(input: GenerateExamInput): string[] {
  if (input.kind === 'diagnostic' || !input.historyDigest) return []
  return ['KẾT QUẢ CÁC ĐỀ ĐÃ CHẤM GẦN NHẤT:', input.historyDigest]
}

function gapLines(input: GenerateExamInput, allowed: ReadonlySet<string>): string[] {
  const gaps = input.gapSkillIds.filter((id) => allowed.has(id))
  if (input.kind === 'diagnostic' || gaps.length === 0) return []
  const lines = gaps.map((id) => `${id}: ${getSkill(id)?.title ?? id}`)
  return ['KỸ NĂNG EM ĐANG HỔNG (ưu tiên nhắm tới):', ...bullets(lines)]
}

function tutorRequestLines(input: GenerateExamInput): string[] {
  const lines: string[] = []
  if (input.focusText) lines.push(`GIA SƯ MUỐN TẬP TRUNG: ${compact(input.focusText, 500)}`)
  if (input.requestText) {
    lines.push(`YÊU CẦU HOẶC MẪU ĐỀ CỦA GIA SƯ: ${compact(input.requestText, 2000)}`)
  }
  return lines
}

function attachmentLines(input: GenerateExamInput): string[] {
  const binary = input.attachments.filter((file) => file.kind !== 'text').length
  const lines: string[] = []
  if (input.attachments.length > 0) {
    lines.push(
      `ĐÍNH KÈM: ${input.attachments.length} file mẫu đề hoặc yêu cầu${binary > 0 ? ` (${binary} ảnh/PDF gửi kèm)` : ''}. Bám theo cấu trúc, dạng bài, mức độ của mẫu nhưng tạo câu MỚI, không chép lại.`,
    )
  }
  for (const file of input.attachments) {
    if (file.kind !== 'text') continue
    lines.push(
      `TRÍCH TỪ FILE "${file.name}" (công thức có thể mất cấu trúc):`,
      compact(file.text, ATTACHMENT_TEXT_MAX),
    )
  }
  return lines
}

function customErrorLines(input: GenerateExamInput, allowed: ReadonlySet<string>): string[] {
  const errors = input.customErrors.filter((error) => allowed.has(error.skillId))
  if (errors.length === 0) return []
  return [
    'LỖI RIÊNG GIA SƯ ĐÃ GHI (dùng làm ý tưởng phương án nhiễu; ghi mô tả ngắn vào distractors):',
    ...bullets(
      errors.map(
        (error) =>
          `${error.skillId}: ${error.label}${error.wrongExample ? ` (ví dụ sai: ${error.wrongExample})` : ''}`,
      ),
    ),
  ]
}

function recentLines(input: GenerateExamInput): string[] {
  if (input.recentQuestions.length === 0) return []
  return [
    'CÁC CÂU ĐÃ GIAO CHO EM GẦN ĐÂY (không lặp lại nội dung, dạng bài hay số liệu):',
    ...bullets(input.recentQuestions.map((question) => compact(question.text, RECENT_TEXT_MAX))),
  ]
}

/** Khối kỹ năng hợp lệ + lỗi thường gặp, dùng cho cả soạn đề và xin bổ sung. */
export function skillAndErrorSections(input: GenerateExamInput): string[][] {
  const skills = allowedSkills(input)
  return [
    ['KỸ NĂNG HỢP LỆ (skillId: tên kỹ năng):', ...skillLines(skills)],
    ['LỖI THƯỜNG GẶP (errorId: mô tả):', ...errorLines(errorsOf(skills))],
  ]
}

/** Thông tin chung về học sinh và nội dung, dùng cho cả soạn đề và xin bổ sung. */
export function studentAndContentLines(input: GenerateExamInput): string[] {
  return [
    `HỌC SINH: lớp ${input.student.grade}.`,
    'GHI CHÚ HỒ SƠ CỦA GIA SƯ:',
    ...notesLines(input.student.notes),
    `NỘI DUNG RA ĐỀ (Toán lớp ${input.gradeOfContent}): ${contentLabel(input.topicIds, input.customTopic)}.`,
  ]
}

export function generateExamPrompt(input: GenerateExamInput): Prompt {
  const allowed = new Set(allowedSkills(input).map((skill) => skill.id))
  const total = mixTotal(input.mix)
  const requirements = [
    `CƠ CẤU ĐỀ (bắt buộc đúng, không thừa không thiếu): tổng ${total} câu.`,
    ...mixLines(input.mix),
    '- Trong questions, viết phần trắc nghiệm trước rồi tự luận; mỗi phần xếp từ dễ đến khó.',
  ]
  if (input.focusText) {
    requirements.push(
      '- Với mỗi ý gia sư muốn tập trung, ra ít nhất một câu đặt đúng chỗ học sinh dễ sai và ghi ý đó vào target.',
    )
  }
  const user = joinSections([
    [...studentAndContentLines(input), ...kindLines(input)],
    difficultyLines(input),
    historyLines(input),
    gapLines(input, allowed),
    tutorRequestLines(input),
    attachmentLines(input),
    ...skillAndErrorSections(input),
    customErrorLines(input, allowed),
    recentLines(input),
    requirements,
    [
      'title: tiêu đề ngắn của đề (tối đa 12 từ).',
      'rationale: tối đa 3 ý, mỗi ý dưới 25 từ: bạn hiểu ghi chú và dữ liệu thế nào, đã điều chỉnh đề ra sao.',
    ],
  ])
  return { system: EXAM_SYSTEM, user }
}
