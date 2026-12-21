import { describe, expect, it } from 'vitest'
import { checkQuestions, normalizeQuestion } from './exam-check'
import { essay, mcq, SKILL_MULTIPLY, SKILL_VALUE } from './testing'

const scope = {
  skillIds: new Set([SKILL_VALUE]),
  types: new Set(['mcq', 'essay'] as const),
  existing: [],
}

describe('normalizeQuestion', () => {
  it('bỏ sourceId, null thừa; target thiếu → null', () => {
    const { target: _target, ...rest } = essay(2)
    expect(normalizeQuestion({ ...rest, sourceId: 'x', choices: null })).toEqual({
      ...essay(2),
      target: null,
    })
  })
})

describe('checkQuestions', () => {
  it('loại câu sai kỹ năng, sai loại, trùng nội dung; giữ câu đúng', () => {
    const result = checkQuestions(
      [
        mcq(2),
        mcq(2),
        { ...mcq(3), skillId: SKILL_MULTIPLY },
        { ...essay(2), choices: ['a', 'b', 'c', 'd'] },
        'không phải câu',
      ],
      { ...scope, types: new Set(['mcq', 'essay'] as const) },
    )
    expect(result.questions).toHaveLength(1)
    expect(result.issues).toHaveLength(4)
    expect(result.issues.join('\n')).toContain(SKILL_MULTIPLY)
  })

  it('không nhận câu loại mà cơ cấu không cần, hay trùng câu đã có', () => {
    const result = checkQuestions([essay(2), mcq(5)], {
      ...scope,
      types: new Set(['mcq'] as const),
      existing: [mcq(5)],
    })
    expect(result.questions).toEqual([])
    expect(result.issues).toHaveLength(2)
  })
})
