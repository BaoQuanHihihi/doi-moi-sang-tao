import { describe, expect, it } from 'vitest'
import { fitToMix, orderQuestions } from './mix-fit'
import { essay, mcq, mixOf } from './testing'

describe('fitToMix', () => {
  it('giữ đúng cơ cấu theo thứ tự AI viết, cắt thừa, tính phần thiếu', () => {
    const questions = [essay(1, 'hard'), mcq(1, 'easy'), mcq(2, 'easy'), mcq(3, 'medium')]
    const fit = fitToMix(questions, mixOf([1, 1, 0], [0, 1, 1]))
    expect(fit.kept.map((q) => q.text)).toEqual([mcq(1).text, mcq(3).text, essay(1).text])
    expect(fit.trimmed).toBe(1)
    expect(fit.missing).toEqual(mixOf([0, 0, 0], [0, 1, 0]))
  })
})

describe('orderQuestions', () => {
  it('trắc nghiệm trước, dễ → khó, giữ thứ tự khi bằng nhau', () => {
    const ordered = orderQuestions([
      essay(1, 'easy'),
      mcq(2, 'hard'),
      mcq(3, 'easy'),
      mcq(4, 'easy'),
    ])
    expect(ordered.map((q) => q.text)).toEqual([
      mcq(3).text,
      mcq(4).text,
      mcq(2).text,
      essay(1).text,
    ])
  })
})
