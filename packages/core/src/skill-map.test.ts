import type { ResultStatus } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import {
  attemptsFromGradedExams,
  computeSkillMap,
  type SkillAttempt,
  summarizeSkillMap,
} from './skill-map'
import { DAY_MS, gradedExam, SKILL_A, SKILL_B, T0 } from './testing'

/** Mỗi trạng thái là kết quả của một đề riêng, cũ → mới. */
function history(statuses: readonly ResultStatus[], skillId = SKILL_A): SkillAttempt[] {
  return statuses.map((status, i) => ({
    examId: `e${i}`,
    gradedAt: T0 + i * DAY_MS,
    skillId,
    status,
  }))
}

const statusOf = (statuses: readonly ResultStatus[]) =>
  computeSkillMap(history(statuses)).get(SKILL_A)?.status

describe('computeSkillMap: statuses', () => {
  test('has no entry for a skill that was never attempted (untested)', () => {
    expect(computeSkillMap([]).size).toBe(0)
  })

  test.each<[string, ResultStatus[], string]>([
    ['wrong once', ['wrong'], 'gap'],
    ['skipped once', ['skipped'], 'gap'],
    ['correct then wrong', ['correct', 'wrong'], 'gap'],
    ['correct then skipped', ['correct', 'skipped'], 'gap'],
    ['wrong, wrong', ['wrong', 'wrong'], 'gap'],
    ['correct once (not enough evidence yet)', ['correct'], 'filling'],
    ['wrong then correct', ['wrong', 'correct'], 'filling'],
    ['correct, wrong, correct', ['correct', 'wrong', 'correct'], 'filling'],
    ['wrong, correct, wrong, correct', ['wrong', 'correct', 'wrong', 'correct'], 'filling'],
    ['wrong, correct, correct', ['wrong', 'correct', 'correct'], 'filled'],
    ['skipped, correct, correct', ['skipped', 'correct', 'correct'], 'filled'],
    ['correct, wrong, correct, correct', ['correct', 'wrong', 'correct', 'correct'], 'filled'],
    ['correct, correct', ['correct', 'correct'], 'solid'],
    ['correct ×4', ['correct', 'correct', 'correct', 'correct'], 'solid'],
  ])('%s → %s', (_, statuses, expected) => {
    expect(statusOf(statuses)).toBe(expected)
  })
})

describe('computeSkillMap: grouping and ordering', () => {
  test('sorts attempts by time before classifying', () => {
    const shuffled = history(['wrong', 'correct', 'correct']).reverse()

    const state = computeSkillMap(shuffled).get(SKILL_A)

    expect(state?.status).toBe('filled')
    expect(state?.history.map((a) => a.examId)).toEqual(['e0', 'e1', 'e2'])
  })

  test('judges each skill separately', () => {
    const attempts = [...history(['wrong'], SKILL_A), ...history(['correct', 'correct'], SKILL_B)]

    const map = computeSkillMap(attempts)

    expect(map.get(SKILL_A)?.status).toBe('gap')
    expect(map.get(SKILL_B)?.status).toBe('solid')
  })

  test('counts several questions of one skill in one exam as a single outcome', () => {
    const sameExam: SkillAttempt[] = [
      { examId: 'e0', gradedAt: T0, skillId: SKILL_A, status: 'correct' },
      { examId: 'e0', gradedAt: T0, skillId: SKILL_A, status: 'correct' },
    ]

    // Hai câu đúng trong cùng một đề chưa đủ "vững" (cần ≥ 2 đề).
    expect(computeSkillMap(sameExam).get(SKILL_A)?.status).toBe('filling')
  })

  test('an exam is a failure when any of its questions for the skill is not correct', () => {
    const attempts: SkillAttempt[] = [
      { examId: 'e0', gradedAt: T0, skillId: SKILL_A, status: 'correct' },
      { examId: 'e0', gradedAt: T0, skillId: SKILL_A, status: 'wrong' },
    ]

    expect(computeSkillMap(attempts).get(SKILL_A)?.status).toBe('gap')
  })

  test('keeps every question attempt in the history, oldest first', () => {
    const attempts: SkillAttempt[] = [
      { examId: 'e0', gradedAt: T0, skillId: SKILL_A, status: 'wrong', questionId: 'q1' },
      { examId: 'e0', gradedAt: T0, skillId: SKILL_A, status: 'correct', questionId: 'q2' },
    ]

    expect(computeSkillMap(attempts).get(SKILL_A)?.history).toHaveLength(2)
  })

  test('does not mutate the input array', () => {
    const attempts = history(['wrong', 'correct']).reverse()
    const snapshot = [...attempts]

    computeSkillMap(attempts)

    expect(attempts).toEqual(snapshot)
  })
})

describe('attemptsFromGradedExams', () => {
  test('creates one attempt per question with its result', () => {
    const exam = gradedExam({
      id: 'x',
      cases: [
        { status: 'correct', skillId: SKILL_A },
        { status: 'wrong', skillId: SKILL_B },
      ],
    })

    expect(attemptsFromGradedExams([exam])).toEqual([
      { examId: 'x', gradedAt: T0, skillId: SKILL_A, status: 'correct', questionId: 'x-q0' },
      { examId: 'x', gradedAt: T0, skillId: SKILL_B, status: 'wrong', questionId: 'x-q1' },
    ])
  })

  test('treats a question with no result as skipped', () => {
    const exam = gradedExam({ id: 'x', cases: ['correct', 'correct'] })
    const partial = {
      ...exam,
      grading: { ...exam.grading, results: exam.grading.results.slice(0, 1) },
    }

    expect(attemptsFromGradedExams([partial]).map((a) => a.status)).toEqual(['correct', 'skipped'])
  })

  test('feeds computeSkillMap end to end', () => {
    const exams = [
      gradedExam({ id: 'a', gradedAt: T0, cases: ['wrong'] }),
      gradedExam({ id: 'b', gradedAt: T0 + DAY_MS, cases: ['correct'] }),
      gradedExam({ id: 'c', gradedAt: T0 + 2 * DAY_MS, cases: ['correct'] }),
    ]

    const map = computeSkillMap(attemptsFromGradedExams(exams))

    expect(map.get(SKILL_A)?.status).toBe('filled')
  })
})

describe('summarizeSkillMap', () => {
  const map = computeSkillMap([
    ...history(['wrong'], 'g6.a.gap'),
    ...history(['correct'], 'g6.a.filling'),
    ...history(['wrong', 'correct', 'correct'], 'g6.a.filled'),
    ...history(['correct', 'correct'], 'g6.a.solid-1'),
    ...history(['correct', 'correct'], 'g6.a.solid-2'),
  ])

  test('counts skills per status with all five keys present', () => {
    expect(summarizeSkillMap(map)).toEqual({
      untested: 0,
      gap: 1,
      filling: 1,
      filled: 1,
      solid: 2,
    })
  })

  test('counts untested skills from the given universe', () => {
    const all = ['g6.a.gap', 'g6.a.solid-1', 'g6.x.chua-lam', 'g6.x.chua-lam', 'g6.x.khac']

    expect(summarizeSkillMap(map, all).untested).toBe(2)
  })

  test('counts an empty map as all zeros', () => {
    expect(summarizeSkillMap(new Map())).toEqual({
      untested: 0,
      gap: 0,
      filling: 0,
      filled: 0,
      solid: 0,
    })
  })
})
