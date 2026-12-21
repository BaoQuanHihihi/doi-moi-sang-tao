import { describe, expect, test } from 'vitest'
import { examSignature, questionSignature } from './signature'

const MCQ = {
  text: 'Tính $2^3$',
  choices: ['6', '8', '9', '5'],
  answer: 'B',
}
const ESSAY = { text: 'Tìm $x$ biết $x+1=3$', answer: '$x=2$' }

describe('examSignature', () => {
  test('is stable across calls and formatted as 14 hex characters', () => {
    const signature = examSignature([MCQ, ESSAY])

    expect(examSignature([MCQ, ESSAY])).toBe(signature)
    expect(signature).toMatch(/^[0-9a-f]{14}$/)
  })

  test('ignores fields that do not affect the answer check', () => {
    const withExtras = { ...ESSAY, solution: 'Chuyển vế', level: 'easy', id: 'q9' }

    expect(examSignature([MCQ, withExtras])).toBe(examSignature([MCQ, ESSAY]))
  })

  test('does not depend on question order', () => {
    expect(examSignature([MCQ, ESSAY])).toBe(examSignature([ESSAY, MCQ]))
  })

  test.each([
    ['text', { ...MCQ, text: 'Tính $2^4$' }],
    ['choices', { ...MCQ, choices: ['6', '8', '9', '4'] }],
    ['answer', { ...MCQ, answer: 'C' }],
  ])('changes when the %s of a question changes', (_, changed) => {
    expect(examSignature([changed, ESSAY])).not.toBe(examSignature([MCQ, ESSAY]))
  })

  test('changes when a question is added or removed', () => {
    expect(examSignature([MCQ])).not.toBe(examSignature([MCQ, ESSAY]))
    expect(examSignature([])).not.toBe(examSignature([MCQ]))
  })

  test('tells a duplicated question apart from a single one', () => {
    expect(examSignature([MCQ, MCQ])).not.toBe(examSignature([MCQ]))
  })
})

describe('questionSignature', () => {
  test('distinguishes a missing choices list from an empty text change', () => {
    expect(questionSignature(ESSAY)).not.toBe(questionSignature({ ...ESSAY, choices: ['a'] }))
  })
})
