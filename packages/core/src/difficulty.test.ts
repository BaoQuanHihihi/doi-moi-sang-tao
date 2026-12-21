import { mixTotal } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import { estimateMinutes, type Shift, splitMix, suggestMix } from './difficulty'
import { casesWith, DAY_MS, gradedExam, T0 } from './testing'

/** Số câu Dễ / Trung bình / Khó của một cơ cấu. */
function totals(mix: ReturnType<typeof splitMix>) {
  return [
    mix.mcq.easy + mix.essay.easy,
    mix.mcq.medium + mix.essay.medium,
    mix.mcq.hard + mix.essay.hard,
  ]
}

describe('splitMix', () => {
  test('splits each level into mcq = round(n/2) and essay = n - mcq', () => {
    expect(splitMix({ easy: 5, medium: 2, hard: 1 })).toEqual({
      mcq: { easy: 3, medium: 1, hard: 1 },
      essay: { easy: 2, medium: 1, hard: 0 },
    })
    expect(splitMix({ easy: 3, medium: 4, hard: 3 })).toEqual({
      mcq: { easy: 2, medium: 2, hard: 2 },
      essay: { easy: 1, medium: 2, hard: 1 },
    })
  })
})

describe('suggestMix: diagnostic', () => {
  test('always suggests 3 easy, 4 medium, 3 hard with shift 0', () => {
    const result = suggestMix({ kind: 'diagnostic', gradedExams: [] })

    expect(totals(result.mix)).toEqual([3, 4, 3])
    expect(result.shift).toBe(0)
    expect(result.reasons).toHaveLength(1)
    expect(result.reasons[0]).toContain('kiểm tra đầu vào')
  })

  test('ignores earlier results', () => {
    const hard = gradedExam({ fit: 'hard', cases: casesWith(0, 4) })

    const result = suggestMix({ kind: 'diagnostic', gradedExams: [hard] })

    expect(totals(result.mix)).toEqual([3, 4, 3])
    expect(result.shift).toBe(0)
  })
})

describe('suggestMix: practice without history', () => {
  test('uses the balanced mix and explains why', () => {
    const result = suggestMix({ kind: 'practice', gradedExams: [] })

    expect(result.shift).toBe(0)
    expect(totals(result.mix)).toEqual([3, 3, 2])
    expect(result.reasons).toEqual([
      'Chưa có kết quả nào, nên dùng mức cân bằng. Sau khi chấm, đề kế tiếp sẽ tự điều chỉnh.',
    ])
  })
})

describe('suggestMix: practice shift table', () => {
  const TABLE: [Shift, number[]][] = [
    [-2, [5, 2, 1]],
    [-1, [4, 3, 1]],
    [0, [3, 3, 2]],
    [1, [2, 3, 3]],
    [2, [1, 3, 4]],
  ]

  test.each(TABLE)('shift %i gives the documented mix', (shift, expected) => {
    // Hai đề cùng đánh giá để chạm được cả ±2; shift 0/±1 dùng một đề.
    const exams = {
      '-2': [
        gradedExam({ id: 'a', fit: 'hard', cases: ['wrong'] }),
        gradedExam({ id: 'b', fit: 'hard', gradedAt: T0 - DAY_MS, cases: ['wrong'] }),
      ],
      '-1': [gradedExam({ fit: 'hard', cases: ['wrong'] })],
      '0': [gradedExam({ fit: 'ok', cases: ['correct'] })],
      '1': [gradedExam({ fit: 'easy', cases: ['correct'] })],
      '2': [
        gradedExam({ id: 'a', fit: 'easy', cases: ['correct'] }),
        gradedExam({ id: 'b', fit: 'easy', gradedAt: T0 - DAY_MS, cases: ['correct'] }),
      ],
    }[String(shift) as '-2']

    const result = suggestMix({ kind: 'practice', gradedExams: exams })

    expect(result.shift).toBe(shift)
    expect(totals(result.mix)).toEqual(expected)
    expect(mixTotal(result.mix)).toBe(8)
  })
})

describe('suggestMix: practice rules', () => {
  test('describes the latest exam with date, fit and score', () => {
    const exam = gradedExam({ fit: 'hard', cases: casesWith(1, 4) })

    const { reasons } = suggestMix({ kind: 'practice', gradedExams: [exam] })

    expect(reasons[0]).toBe('Đề gần nhất (18/12): quá khó, đúng 1/4 câu.')
    expect(reasons[1]).toBe('Giảm câu khó, thêm câu dễ để em lấy lại đà.')
  })

  test('uses the most recently graded exam regardless of input order', () => {
    const older = gradedExam({
      id: 'old',
      fit: 'hard',
      gradedAt: T0 - 5 * DAY_MS,
      cases: ['wrong'],
    })
    const newer = gradedExam({ id: 'new', fit: 'easy', gradedAt: T0, cases: ['correct'] })

    expect(suggestMix({ kind: 'practice', gradedExams: [older, newer] }).shift).toBe(1)
    expect(suggestMix({ kind: 'practice', gradedExams: [newer, older] }).shift).toBe(1)
  })

  test('does not mutate the input list', () => {
    const older = gradedExam({ id: 'old', gradedAt: T0 - DAY_MS, cases: ['wrong'] })
    const newer = gradedExam({ id: 'new', gradedAt: T0, cases: ['wrong'] })
    const list = [older, newer]

    suggestMix({ kind: 'practice', gradedExams: list })

    expect(list).toEqual([older, newer])
  })

  test('does not double the step when the two latest exams have different fits', () => {
    const latest = gradedExam({ id: 'a', fit: 'hard', cases: ['wrong'] })
    const previous = gradedExam({ id: 'b', fit: 'ok', gradedAt: T0 - DAY_MS, cases: ['correct'] })

    const result = suggestMix({ kind: 'practice', gradedExams: [latest, previous] })

    expect(result.shift).toBe(-1)
    expect(result.reasons.some((r) => r.startsWith('Hai đề liên tiếp'))).toBe(false)
  })

  test('does not double the step when both latest exams are "vừa sức"', () => {
    const exams = [
      gradedExam({ id: 'a', fit: 'ok', cases: ['correct'] }),
      gradedExam({ id: 'b', fit: 'ok', gradedAt: T0 - DAY_MS, cases: ['correct'] }),
    ]

    const result = suggestMix({ kind: 'practice', gradedExams: exams })

    expect(result.shift).toBe(0)
    expect(result.reasons).toContain('Giữ mức cân bằng.')
  })

  test('adds a step and a reason when two consecutive exams are both too hard', () => {
    const exams = [
      gradedExam({ id: 'a', fit: 'hard', cases: ['wrong'] }),
      gradedExam({ id: 'b', fit: 'hard', gradedAt: T0 - DAY_MS, cases: ['wrong'] }),
    ]

    const { shift, reasons } = suggestMix({ kind: 'practice', gradedExams: exams })

    expect(shift).toBe(-2)
    expect(reasons).toContain('Hai đề liên tiếp cùng nhận xét «quá khó», nên điều chỉnh mạnh hơn.')
  })

  test('clamps the shift to [-2, 2] even with a longer streak', () => {
    const exams = [0, 1, 2, 3].map((i) =>
      gradedExam({ id: `e${i}`, fit: 'easy', gradedAt: T0 - i * DAY_MS, cases: ['correct'] }),
    )

    expect(suggestMix({ kind: 'practice', gradedExams: exams }).shift).toBe(2)
  })

  test('falls back to accuracy when the tutor gave no fit rating', () => {
    const high = gradedExam({ fit: null, cases: casesWith(9, 10) })
    const low = gradedExam({ fit: undefined, cases: casesWith(3, 10) })
    const middle = gradedExam({ fit: null, cases: casesWith(4, 10) })

    expect(suggestMix({ kind: 'practice', gradedExams: [high] }).shift).toBe(1)
    expect(suggestMix({ kind: 'practice', gradedExams: [low] }).shift).toBe(-1)
    expect(suggestMix({ kind: 'practice', gradedExams: [middle] }).shift).toBe(0)
  })

  test('says the fit was not rated when it is missing', () => {
    const exam = gradedExam({ fit: null, cases: casesWith(2, 4) })

    const { reasons } = suggestMix({ kind: 'practice', gradedExams: [exam] })

    expect(reasons[0]).toBe('Đề gần nhất (18/12): chưa nhận xét độ vừa sức, đúng 2/4 câu.')
  })

  test('never doubles the step from accuracy-only exams', () => {
    const exams = [
      gradedExam({ id: 'a', fit: null, cases: casesWith(0, 4) }),
      gradedExam({ id: 'b', fit: null, gradedAt: T0 - DAY_MS, cases: casesWith(0, 4) }),
    ]

    expect(suggestMix({ kind: 'practice', gradedExams: exams }).shift).toBe(-1)
  })

  test('explains an increase with "Tăng câu khó"', () => {
    const exam = gradedExam({ fit: 'easy', cases: casesWith(4, 4) })

    expect(suggestMix({ kind: 'practice', gradedExams: [exam] }).reasons).toContain(
      'Tăng câu khó để em thử sức.',
    )
  })
})

describe('suggestMix: latest analysis', () => {
  const patterns = ['Nhầm lũy thừa với phép nhân.', 'Lẫn quy tắc cộng, trừ số mũ', 'Ẩu khi chép đề']

  test('mentions up to two patterns from the latest analysis', () => {
    const exam = gradedExam({
      fit: 'ok',
      cases: ['correct'],
      analysis: { overview: 'ok', patterns },
    })

    const { reasons } = suggestMix({ kind: 'practice', gradedExams: [exam] })

    expect(reasons.at(-1)).toBe(
      'Phân tích gần nhất: Nhầm lũy thừa với phép nhân; Lẫn quy tắc cộng, trừ số mũ.',
    )
  })

  test('takes the analysis of the most recent exam that has one', () => {
    const exams = [
      gradedExam({ id: 'new', cases: ['correct'], analysis: null }),
      gradedExam({
        id: 'old',
        gradedAt: T0 - DAY_MS,
        cases: ['correct'],
        analysis: { overview: 'x', patterns: ['Cũ hơn'] },
      }),
    ]

    const { reasons } = suggestMix({ kind: 'practice', gradedExams: exams })

    expect(reasons.at(-1)).toBe('Phân tích gần nhất: Cũ hơn.')
  })

  test('adds nothing when no exam has an analysis', () => {
    const exam = gradedExam({ cases: ['correct'] })

    const { reasons } = suggestMix({ kind: 'practice', gradedExams: [exam] })

    expect(reasons.some((r) => r.startsWith('Phân tích gần nhất'))).toBe(false)
  })

  test('adds nothing when the analysis has no patterns', () => {
    const exam = gradedExam({ cases: ['correct'], analysis: { overview: 'ổn', patterns: [] } })

    const { reasons } = suggestMix({ kind: 'practice', gradedExams: [exam] })

    expect(reasons.some((r) => r.startsWith('Phân tích gần nhất'))).toBe(false)
  })
})

describe('estimateMinutes', () => {
  test('charges 2, 4 and 7 minutes per easy, medium and hard question', () => {
    const mix = {
      mcq: { easy: 2, medium: 1, hard: 1 },
      essay: { easy: 1, medium: 2, hard: 1 },
    }

    // 3×2 + 3×4 + 2×7
    expect(estimateMinutes(mix)).toBe(32)
  })

  test('returns 0 for an empty mix', () => {
    const zero = { easy: 0, medium: 0, hard: 0 }

    expect(estimateMinutes({ mcq: zero, essay: zero })).toBe(0)
  })

  test('matches the default diagnostic mix', () => {
    const { mix } = suggestMix({ kind: 'diagnostic', gradedExams: [] })

    expect(estimateMinutes(mix)).toBe(3 * 2 + 4 * 4 + 3 * 7)
  })
})
