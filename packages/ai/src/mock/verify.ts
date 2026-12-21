/**
 * Giải độc lập ở chế độ mock (F06): trả đáp án đúng của câu mẫu, trừ câu `mockVerifyMismatch`
 * trả đáp án khác để demo cảnh báo lệch. Câu không có trong kho mẫu → nói rõ là chưa giải được.
 */
import type { MockData } from '@dvs/mock-data'
import { type SolveInput, type SolveOutput, SolveOutputSchema } from '@dvs/shared'
import { findMockQuestion, wrongLetter } from './common'

export const MOCK_UNSOLVED_ANSWER = 'Chưa giải được ở chế độ dữ liệu mẫu'

export function mockSolve(input: SolveInput, data: MockData): SolveOutput {
  const answers = input.questions.map((question) => {
    const fixture = findMockQuestion(data, question.sourceId, question.text)
    if (!fixture) {
      return {
        questionId: question.id,
        answer: MOCK_UNSOLVED_ANSWER,
        work: 'Câu này không có trong kho dữ liệu mẫu nên chế độ mock không kiểm tra được.',
      }
    }
    if (fixture.mockVerifyMismatch) {
      const answer =
        fixture.mockVerifyAnswer ?? (fixture.type === 'mcq' ? wrongLetter(fixture) : fixture.answer)
      return { questionId: question.id, answer }
    }
    return { questionId: question.id, answer: fixture.answer, work: fixture.solution }
  })
  return SolveOutputSchema.parse({ answers })
}
