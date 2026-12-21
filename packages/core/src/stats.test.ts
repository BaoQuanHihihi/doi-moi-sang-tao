import { describe, expect, test } from 'vitest'
import { examStats } from './stats'
import { casesWith, gradedExam } from './testing'

describe('examStats', () => {
  test('counts correct, wrong and skipped answers', () => {
    const { exam, grading } = gradedExam({ cases: ['correct', 'correct', 'wrong', 'skipped'] })

    expect(examStats(exam, grading)).toEqual({
      total: 4,
      correct: 2,
      wrong: 1,
      skipped: 1,
      accuracy: 0.5,
    })
  })

  test('treats questions without a result as skipped', () => {
    const { exam, grading } = gradedExam({ cases: casesWith(1, 3) })

    const stats = examStats(exam, { results: grading.results.slice(0, 1) })

    expect(stats).toMatchObject({ total: 3, correct: 1, wrong: 0, skipped: 2 })
  })

  test('ignores results for questions that are not in the exam', () => {
    const { exam } = gradedExam({ cases: ['correct'] })

    const stats = examStats(exam, {
      results: [
        { questionId: 'e1-q0', status: 'correct' },
        { questionId: 'lạ', status: 'correct' },
      ],
    })

    expect(stats).toMatchObject({ total: 1, correct: 1, skipped: 0, accuracy: 1 })
  })

  test('returns zero accuracy for an exam without questions', () => {
    expect(examStats({ questions: [] }, { results: [] })).toEqual({
      total: 0,
      correct: 0,
      wrong: 0,
      skipped: 0,
      accuracy: 0,
    })
  })
})
