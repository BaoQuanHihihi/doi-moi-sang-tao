import { expect, test } from 'vitest'
import { mixOfQuestions } from './mix-of-questions'

test('đếm số câu theo loại và mức', () => {
  expect(
    mixOfQuestions([
      { type: 'mcq', level: 'easy' },
      { type: 'mcq', level: 'easy' },
      { type: 'essay', level: 'hard' },
    ]),
  ).toEqual({ mcq: { easy: 2, medium: 0, hard: 0 }, essay: { easy: 0, medium: 0, hard: 1 } })
})

test('danh sách rỗng → toàn 0', () => {
  expect(mixOfQuestions([])).toEqual({
    mcq: { easy: 0, medium: 0, hard: 0 },
    essay: { easy: 0, medium: 0, hard: 0 },
  })
})
