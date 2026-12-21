import { describe, expect, test } from 'vitest'
import { GeneratedQuestionSchema, QuestionSchema } from './question'

const mcq = {
  type: 'mcq',
  level: 'easy',
  skillId: 'g6.luy-thua.tinh-gia-tri',
  target: null,
  text: 'Giá trị của $2^5$ là:',
  choices: ['$10$', '$25$', '$32$', '$7$'],
  answer: 'C',
  solution: String.raw`$2^5 = 2\cdot2\cdot2\cdot2\cdot2 = 32$.`,
  distractors: { A: 'g6.luy-thua.err.nham-voi-phep-nhan', D: null },
} as const

const essay = {
  type: 'essay',
  level: 'medium',
  skillId: 'g6.luy-thua.nhan-cung-co-so',
  target: 'cộng cả cơ số khi nhân hai lũy thừa',
  text: String.raw`Viết $3^4 \cdot 3^2$ dưới dạng một lũy thừa.`,
  answer: '$3^6$',
  solution: 'Giữ nguyên cơ số, cộng số mũ: $3^{4+2} = 3^6$.',
} as const

const stored = { id: 'q1', position: 0, verifyStatus: 'none' } as const

function issuePaths(result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) {
  return result.error?.issues.map((issue) => issue.path.join('.')) ?? []
}

describe('GeneratedQuestionSchema', () => {
  test('accepts a well-formed multiple-choice question', () => {
    expect(GeneratedQuestionSchema.safeParse(mcq).success).toBe(true)
  })

  test('accepts a well-formed essay question', () => {
    expect(GeneratedQuestionSchema.safeParse(essay).success).toBe(true)
  })

  test('rejects mcq without exactly four choices', () => {
    const three = GeneratedQuestionSchema.safeParse({ ...mcq, choices: ['$1$', '$2$', '$3$'] })
    const none = GeneratedQuestionSchema.safeParse({ ...mcq, choices: undefined })

    expect(issuePaths(three)).toContain('choices')
    expect(issuePaths(none)).toContain('choices')
  })

  test('rejects mcq whose answer is not a letter A–D', () => {
    const result = GeneratedQuestionSchema.safeParse({ ...mcq, answer: '$32$' })

    expect(issuePaths(result)).toContain('answer')
  })

  test('rejects a distractor attached to the correct option', () => {
    const result = GeneratedQuestionSchema.safeParse({ ...mcq, distractors: { C: 'nhầm' } })

    expect(issuePaths(result)).toContain('distractors.C')
  })

  test('rejects essay that carries choices or distractors', () => {
    const withChoices = GeneratedQuestionSchema.safeParse({ ...essay, choices: mcq.choices })
    const withDistractors = GeneratedQuestionSchema.safeParse({ ...essay, distractors: { A: 'x' } })

    expect(issuePaths(withChoices)).toContain('choices')
    expect(issuePaths(withDistractors)).toContain('distractors')
  })

  test('requires target to be present (string or null)', () => {
    const { target: _omitted, ...withoutTarget } = mcq

    expect(GeneratedQuestionSchema.safeParse(withoutTarget).success).toBe(false)
  })

  test('rejects a malformed skill id', () => {
    const result = GeneratedQuestionSchema.safeParse({ ...mcq, skillId: 'Lũy thừa' })

    expect(issuePaths(result)).toContain('skillId')
  })
})

describe('QuestionSchema', () => {
  test('accepts stored questions of both types', () => {
    expect(QuestionSchema.safeParse({ ...stored, ...mcq }).success).toBe(true)
    expect(QuestionSchema.safeParse({ ...stored, ...essay, verifyAiAnswer: '$3^6$' }).success).toBe(
      true,
    )
  })

  test('applies the same mcq/essay rules as generated questions', () => {
    const result = QuestionSchema.safeParse({ ...stored, ...essay, choices: mcq.choices })

    expect(issuePaths(result)).toContain('choices')
  })

  test('accepts an SVG figure and rejects other markup', () => {
    const svg = '<svg viewBox="0 0 10 10"><line x1="0" y1="0" x2="10" y2="10"/></svg>'

    expect(QuestionSchema.safeParse({ ...stored, ...essay, figureSvg: svg }).success).toBe(true)
    expect(
      QuestionSchema.safeParse({ ...stored, ...essay, figureSvg: '<img src=x>' }).success,
    ).toBe(false)
  })

  test('rejects an unknown verify status', () => {
    const result = QuestionSchema.safeParse({ ...stored, ...mcq, verifyStatus: 'ok' })

    expect(issuePaths(result)).toContain('verifyStatus')
  })
})
