/** Câu lệnh vẽ hình minh họa SVG cho câu hình học (P2), port từ bản thử. */
import type { FigureInput } from '@dvs/shared'
import { bullets, compact, joinSections, type Prompt } from './common'

/** Bỏ các ý hỏi a), b), c) để AI chỉ vẽ phần giả thiết. */
export function stripSubQuestions(text: string): string {
  const index = text.search(/(?:^|\n|[.?!:]\s)\s*(?:\(a\)|a\)|a\/)\s*/)
  return (index < 0 ? text : text.slice(0, index + 1)).trim()
}

const FIGURE_SYSTEM = joinSections([
  [
    'Bạn là giáo viên Toán THCS, vẽ hình minh họa cho đề bài bằng mã SVG.',
    'Bạn trả về đúng một đối tượng JSON theo schema đã cho: svg là MỘT thẻ <svg>…</svg>, alt là mô tả ngắn bằng tiếng Việt cho trình đọc màn hình.',
  ],
  [
    'YÊU CẦU',
    ...bullets([
      'viewBox="0 0 320 240", nét màu tối (#111), độ dày 1.5, không tô màu nền.',
      'Chỉ dùng các thẻ: svg, g, line, circle, ellipse, path, polygon, polyline, rect, text. Không script, style, foreignObject, href hay liên kết ngoài.',
      'Vẽ đúng giả thiết: vị trí các điểm, độ dài, góc vuông (ô vuông nhỏ), các đoạn bằng nhau (gạch nhỏ). Ghi tên điểm bằng thẻ text (font-size 14).',
      'Nét khuất vẽ nét đứt (stroke-dasharray="5 4").',
      'KHÔNG vẽ thêm đường phụ, KHÔNG thể hiện kết quả cần chứng minh hoặc cần tính, KHÔNG ghi các ý hỏi.',
      'Hình cân đối, các điểm không chồng nhau, tên điểm không đè lên nét vẽ.',
    ]),
  ],
])

export function drawFigurePrompt(input: FigureInput): Prompt {
  const user = joinSections([
    [
      `Toán lớp ${input.gradeOfContent}. ĐỀ BÀI (chỉ phần giả thiết, đã bỏ các ý hỏi):`,
      compact(stripSubQuestions(input.questionText), 2000),
    ],
    input.hint ? [`GỢI Ý CỦA GIA SƯ: ${compact(input.hint, 500)}`] : [],
  ])
  return { system: FIGURE_SYSTEM, user }
}
