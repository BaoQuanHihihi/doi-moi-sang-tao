/** Hình minh họa ở chế độ mock (P2): lấy hình mẫu gắn với câu mẫu có cùng nội dung đề. */
import type { MockData } from '@dvs/mock-data'
import { type FigureInput, type FigureOutput, FigureOutputSchema } from '@dvs/shared'
import { AiError } from '../types'
import { findMockQuestion } from './common'

export function mockDrawFigure(input: FigureInput, data: MockData): FigureOutput {
  const question = findMockQuestion(data, undefined, input.questionText)
  const figure = question?.figureId ? data.figureById.get(question.figureId) : undefined
  if (!figure) {
    throw new AiError('unknown', {
      message: 'Chế độ dữ liệu mẫu chưa có hình cho câu này. Thêm API key để AI vẽ hình.',
    })
  }
  return FigureOutputSchema.parse({ svg: figure.svg, alt: figure.alt })
}
