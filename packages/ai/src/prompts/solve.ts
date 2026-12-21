/** Câu lệnh giải độc lập để kiểm tra chéo đáp án (F06); đề gửi đi không kèm đáp án. */
import type { SolveInput } from '@dvs/shared'
import { bullets, joinSections, MATH_STYLE_RULES, type Prompt } from './common'

const LETTERS = ['A', 'B', 'C', 'D'] as const

const SOLVE_SYSTEM = joinSections([
  [
    'Bạn là giáo viên Toán THCS ở Việt Nam. Hãy tự giải độc lập từng bài dưới đây (không có đáp án cho sẵn) để kiểm tra lại đề của đồng nghiệp.',
    'Bạn trả về đúng một đối tượng JSON theo schema đã cho, mỗi bài một phần tử trong answers.',
  ],
  [
    'YÊU CẦU',
    ...bullets([
      'questionId: đúng mã bài như trong đề.',
      'answer: trắc nghiệm chỉ ghi MỘT chữ cái A, B, C hoặc D; tự luận ghi đáp án cuối ngắn gọn, cùng dạng mà đề hỏi (nhiều ý thì "a) …; b) …").',
      'work: tối đa 3 dòng các bước chính để gia sư đối chiếu.',
      'Giải cẩn thận, không đoán. Nếu đề sai hoặc thiếu dữ kiện, ghi điều đó vào work và đưa ra đáp án hợp lý nhất.',
      ...MATH_STYLE_RULES,
    ]),
  ],
])

export function solvePrompt(input: SolveInput): Prompt {
  const blocks = input.questions.map((question) => {
    const lines = [`### Bài ${question.id}`, question.text.trim()]
    if (question.type === 'mcq' && question.choices) {
      lines.push(...question.choices.map((choice, index) => `${LETTERS[index]}. ${choice}`))
      lines.push('(Trắc nghiệm: chỉ trả về một chữ cái A, B, C hoặc D.)')
    }
    return lines
  })
  const user = joinSections([
    [`Toán lớp ${input.gradeOfContent}. Có ${input.questions.length} bài:`],
    ...blocks,
  ])
  return { system: SOLVE_SYSTEM, user }
}
