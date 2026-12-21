import { describe, expect, test } from 'vitest'
import { answersMatch, normalizeAnswer } from './answers'

describe('normalizeAnswer', () => {
  test.each([
    ['$x = 5$', '5'],
    ['X=5.', '5'],
    ['  2 {,} 5 ', '2,5'],
    ['$\\dfrac{1}{2}$', '\\frac{1}{2}'],
    ['\\tfrac{3}{4}', '\\frac{3}{4}'],
    ['$\\left( 1; 2 \\right)$', '(1;2)'],
    ['1\\,000\\;000\\!', '1000000'],
    ['a\\ b', 'ab'],
    ['Đáp số: 7。', 'đápsố:7'],
    ['7...', '7'],
  ])('normalizes %j to %j', (raw, expected) => {
    expect(normalizeAnswer(raw)).toBe(expected)
  })

  test('removes only the first single-letter prefix', () => {
    expect(normalizeAnswer('x=2, y=3')).toBe('2,y=3')
  })

  test('keeps longer LaTeX commands that merely start with left or right', () => {
    expect(normalizeAnswer('A \\Rightarrow B')).toBe('a\\rightarrowb')
    expect(normalizeAnswer('\\leftarrow')).toBe('\\leftarrow')
  })

  test('treats null, undefined and empty input as an empty string', () => {
    expect(normalizeAnswer(null)).toBe('')
    expect(normalizeAnswer(undefined)).toBe('')
    expect(normalizeAnswer('')).toBe('')
  })
})

describe('answersMatch', () => {
  test.each([
    ['$x=2{,}5$', '2,5'],
    ['$\\dfrac{1}{2}$', '\\frac{1}{2}'],
    ['5.', '$5$'],
  ])('matches essay answers %j and %j after normalization', (a, b) => {
    expect(answersMatch(a, b, false)).toBe(true)
  })

  test('rejects essay answers that differ', () => {
    expect(answersMatch('5', '6', false)).toBe(false)
  })

  test('never matches empty essay answers', () => {
    expect(answersMatch('', '', false)).toBe(false)
    expect(answersMatch('$ $', '.', false)).toBe(false)
  })

  test.each([
    ['B', 'b'],
    ['B.', 'B'],
    ['Đáp án: C', 'C'],
    ['a) 2x', 'A'],
    ['(D)', 'D'],
  ])('matches multiple-choice answers %j and %j by letter', (a, b) => {
    expect(answersMatch(a, b, true)).toBe(true)
  })

  test('rejects multiple-choice answers with different letters', () => {
    expect(answersMatch('A', 'B', true)).toBe(false)
  })

  test('does not read letters inside words as choices', () => {
    expect(answersMatch('Bạn', 'B', true)).toBe(false)
    expect(answersMatch('cách làm', 'C', true)).toBe(false)
  })

  test('never matches when a letter is missing on either side', () => {
    expect(answersMatch('', '', true)).toBe(false)
    expect(answersMatch('xyz', 'xyz', true)).toBe(false)
    expect(answersMatch('A', '5', true)).toBe(false)
  })
})
