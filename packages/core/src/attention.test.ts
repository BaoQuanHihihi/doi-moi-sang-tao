import { describe, expect, test } from 'vitest'
import { needsAttention } from './attention'
import { casesWith, gradedExam } from './testing'

const ACTIVE = { archivedAt: null }

describe('needsAttention', () => {
  test('flags an exam rated too hard', () => {
    const exam = gradedExam({ fit: 'hard', cases: casesWith(4, 4) })

    expect(needsAttention(ACTIVE, exam)).toBe(true)
  })

  test('flags accuracy below 40% even when the fit is ok', () => {
    const exam = gradedExam({ fit: 'ok', cases: casesWith(1, 4) })

    expect(needsAttention(ACTIVE, exam)).toBe(true)
  })

  test('flags low accuracy when no fit was rated', () => {
    const exam = gradedExam({ fit: null, cases: casesWith(0, 3) })

    expect(needsAttention(ACTIVE, exam)).toBe(true)
  })

  test('does not flag exactly 40% accuracy', () => {
    const exam = gradedExam({ fit: 'ok', cases: casesWith(2, 5) })

    expect(needsAttention(ACTIVE, exam)).toBe(false)
  })

  test('does not flag a good exam', () => {
    const exam = gradedExam({ fit: 'easy', cases: casesWith(5, 5) })

    expect(needsAttention(ACTIVE, exam)).toBe(false)
  })

  test('does not flag a student without graded exams', () => {
    expect(needsAttention(ACTIVE, null)).toBe(false)
    expect(needsAttention(ACTIVE, undefined)).toBe(false)
  })

  test('does not flag an exam without questions', () => {
    expect(needsAttention(ACTIVE, gradedExam({ fit: 'ok', cases: [] }))).toBe(false)
  })

  test('does not flag archived students', () => {
    const exam = gradedExam({ fit: 'hard', cases: casesWith(0, 4) })

    expect(needsAttention({ archivedAt: 1_700_000_000_000 }, exam)).toBe(false)
  })
})
