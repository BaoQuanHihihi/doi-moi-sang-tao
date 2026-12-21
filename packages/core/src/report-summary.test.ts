import { ReportSummarySchema } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import { type BuildReportSummaryInput, buildReportSummary } from './report-summary'
import { attemptsFromGradedExams, computeSkillMap } from './skill-map'
import { casesWith, DAY_MS, gradedExam, SKILL_A, SKILL_B, T0 } from './testing'
import type { GradedExam } from './types'

const STUDENT = { id: 's1', name: 'Gia  Hân ', grade: 7 as const }
const PERIOD = { start: T0 - 28 * DAY_MS, end: T0 + DAY_MS }

/** Tách một đề đã chấm thành các đối tượng exam/grading như API trả về. */
function parts(graded: GradedExam, studentId = STUDENT.id) {
  return {
    exam: { id: graded.exam.id, studentId, questions: graded.exam.questions },
    grading: {
      examId: graded.exam.id,
      gradedAt: graded.grading.gradedAt,
      results: graded.grading.results,
    },
  }
}

const mapOf = (graded: readonly GradedExam[]) => computeSkillMap(attemptsFromGradedExams(graded))

function summarize(
  graded: readonly GradedExam[],
  overrides: Partial<BuildReportSummaryInput> = {},
) {
  const before = graded.filter((g) => g.grading.gradedAt < PERIOD.start)
  const all = graded.filter((g) => g.grading.gradedAt <= PERIOD.end)
  return buildReportSummary({
    student: STUDENT,
    exams: graded.map((g) => parts(g).exam),
    gradings: graded.map((g) => parts(g).grading),
    skillMapBefore: mapOf(before),
    skillMapAfter: mapOf(all),
    period: PERIOD,
    ...overrides,
  })
}

/** Gia Hân: đề cũ sai, ba đề trong kỳ tiến bộ dần. */
function progressingExams(): GradedExam[] {
  return [
    gradedExam({ id: 'old', gradedAt: PERIOD.start - 5 * DAY_MS, cases: ['wrong'] }),
    gradedExam({
      id: 'p1',
      gradedAt: T0 - 20 * DAY_MS,
      cases: [
        { status: 'correct', skillId: SKILL_A },
        { status: 'wrong', skillId: SKILL_B },
        { status: 'wrong', skillId: SKILL_B },
        { status: 'wrong', skillId: SKILL_B },
      ],
    }),
    gradedExam({
      id: 'p2',
      gradedAt: T0 - 10 * DAY_MS,
      cases: [
        { status: 'correct', skillId: SKILL_A },
        { status: 'correct', skillId: SKILL_B },
        { status: 'wrong', skillId: SKILL_B },
        { status: 'wrong', skillId: SKILL_B },
      ],
    }),
    gradedExam({
      id: 'p3',
      gradedAt: T0,
      cases: [
        { status: 'correct', skillId: SKILL_A },
        { status: 'correct', skillId: SKILL_A },
        { status: 'correct', skillId: SKILL_A },
        { status: 'wrong', skillId: SKILL_B },
      ],
    }),
  ]
}

describe('buildReportSummary', () => {
  test('produces a summary that satisfies ReportSummarySchema', () => {
    const summary = summarize(progressingExams())

    expect(ReportSummarySchema.safeParse(summary).success).toBe(true)
  })

  test('counts graded exams inside the period only', () => {
    const summary = summarize(progressingExams())

    expect(summary.examCount).toBe(3)
    expect(summary.periodStart).toBe(PERIOD.start)
    expect(summary.periodEnd).toBe(PERIOD.end)
  })

  test('takes accuracy from the first and the last exam of the period', () => {
    const summary = summarize(progressingExams())

    expect(summary.accuracyStart).toBe(0.25)
    expect(summary.accuracyEnd).toBe(0.75)
  })

  test('leaves accuracy empty with fewer than two exams in the period', () => {
    const one = [gradedExam({ id: 'p1', cases: casesWith(1, 2) })]

    const summary = summarize(one)

    expect(summary.examCount).toBe(1)
    expect(summary.accuracyStart).toBeNull()
    expect(summary.accuracyEnd).toBeNull()
  })

  test('handles a period without any exam', () => {
    const summary = summarize([])

    expect(summary).toMatchObject({
      examCount: 0,
      accuracyStart: null,
      accuracyEnd: null,
      filledSkills: [],
      practicingSkills: [],
      gapSkills: [],
      plan: null,
    })
    expect(ReportSummarySchema.safeParse(summary).success).toBe(true)
  })

  test('lists skills that became filled or solid during the period', () => {
    const exams = progressingExams()

    const summary = summarize(exams)

    // Kỹ năng A: trước kỳ sai → trong kỳ đúng 3 đề liên tiếp = đã lấp.
    expect(summary.filledSkills).toEqual([
      { skillId: SKILL_A, title: 'Viết tích các thừa số bằng nhau dưới dạng lũy thừa' },
    ])
    expect(summary.gapSkills).toEqual([
      { skillId: SKILL_B, title: 'Tính giá trị của một lũy thừa' },
    ])
    expect(summary.practicingSkills).toEqual([])
  })

  test('does not list a skill that was already filled before the period', () => {
    const exams = [
      gradedExam({ id: 'a', gradedAt: PERIOD.start - 9 * DAY_MS, cases: ['correct'] }),
      gradedExam({ id: 'b', gradedAt: PERIOD.start - 8 * DAY_MS, cases: ['correct'] }),
      gradedExam({ id: 'c', gradedAt: T0 - DAY_MS, cases: ['correct'] }),
    ]

    const summary = summarize(exams)

    expect(summary.filledSkills).toEqual([])
    expect(summary.skillCounts.solid).toBe(1)
  })

  test('lists practicing skills and counts every status', () => {
    const exams = [
      gradedExam({
        id: 'a',
        gradedAt: T0 - 3 * DAY_MS,
        cases: [{ status: 'wrong', skillId: SKILL_A }],
      }),
      gradedExam({
        id: 'b',
        gradedAt: T0 - DAY_MS,
        cases: [{ status: 'correct', skillId: SKILL_A }],
      }),
    ]

    const summary = summarize(exams)

    expect(summary.practicingSkills.map((s) => s.skillId)).toEqual([SKILL_A])
    expect(summary.skillCounts).toEqual({ untested: 0, gap: 0, filling: 1, filled: 0, solid: 0 })
  })

  test('orders skills by curriculum order and keeps unknown ids last with the id as title', () => {
    const before = new Map()
    const after = new Map([
      ['g9.khong-co.z', { status: 'gap' as const }],
      ['g6.luy-thua.tinh-gia-tri', { status: 'gap' as const }],
      ['g6.luy-thua.viet-luy-thua', { status: 'gap' as const }],
      ['g9.khong-co.a', { status: 'gap' as const }],
    ])

    const summary = summarize([], { skillMapBefore: before, skillMapAfter: after })

    expect(summary.gapSkills.map((s) => s.skillId)).toEqual([
      'g6.luy-thua.viet-luy-thua',
      'g6.luy-thua.tinh-gia-tri',
      'g9.khong-co.a',
      'g9.khong-co.z',
    ])
    expect(summary.gapSkills.at(-1)?.title).toBe('g9.khong-co.z')
  })

  test('collapses whitespace in the display name', () => {
    expect(summarize([]).displayName).toBe('Gia Hân')
  })

  test('ignores exams that belong to another student', () => {
    const own = gradedExam({ id: 'own', gradedAt: T0 - DAY_MS, cases: ['correct'] })
    const foreign = gradedExam({ id: 'foreign', gradedAt: T0 - DAY_MS, cases: ['wrong'] })

    const summary = summarize([own, foreign], {
      exams: [parts(own).exam, parts(foreign, 'someone-else').exam],
      gradings: [parts(own).grading, parts(foreign, 'someone-else').grading],
    })

    expect(summary.examCount).toBe(1)
  })

  test('ignores gradings whose exam is unknown or graded after the period', () => {
    const late = gradedExam({ id: 'late', gradedAt: PERIOD.end + DAY_MS, cases: ['correct'] })
    const orphan = gradedExam({ id: 'orphan', gradedAt: T0, cases: ['correct'] })

    const summary = summarize([], {
      exams: [parts(late).exam],
      gradings: [parts(late).grading, parts(orphan).grading],
    })

    expect(summary.examCount).toBe(0)
  })

  test('includes exams graded exactly on the period boundaries', () => {
    const atStart = gradedExam({ id: 'a', gradedAt: PERIOD.start, cases: ['wrong'] })
    const atEnd = gradedExam({ id: 'b', gradedAt: PERIOD.end, cases: ['correct'] })

    expect(summarize([atStart, atEnd]).examCount).toBe(2)
  })

  test('rejects a period that ends before it starts', () => {
    expect(() => summarize([], { period: { start: T0, end: T0 - 1 } })).toThrow(RangeError)
  })
})

describe('buildReportSummary: plan', () => {
  const exams = progressingExams()
  const analyses = [
    { examId: 'p1', nextSuggestion: 'Luyện lại kỹ năng B.', createdAt: 1 },
    { examId: 'p3', nextSuggestion: '  Tuần tới ôn thêm kỹ năng B.  ', createdAt: 5 },
    { examId: 'p3', nextSuggestion: 'Bản phân tích cũ hơn của đề p3.', createdAt: 2 },
    { examId: 'khong-co', nextSuggestion: 'Của đề lạ', createdAt: 99 },
    { examId: 'p2', nextSuggestion: '   ', createdAt: 99 },
  ]

  test('takes nextSuggestion of the latest analysis of the latest graded exam', () => {
    expect(summarize(exams, { analyses }).plan).toBe('Tuần tới ôn thêm kỹ năng B.')
  })

  test('prefers the newer analysis when two share the same exam and the createdAt is missing on one', () => {
    const summary = summarize(exams, {
      analyses: [
        { examId: 'p3', nextSuggestion: 'Có ngày', createdAt: 3 },
        { examId: 'p3', nextSuggestion: 'Không có ngày' },
      ],
    })

    expect(summary.plan).toBe('Có ngày')
  })

  test('is null without analyses', () => {
    expect(summarize(exams).plan).toBeNull()
    expect(summarize(exams, { analyses: [] }).plan).toBeNull()
  })

  test('ignores analyses of exams graded after the period end', () => {
    const summary = summarize(exams, {
      period: { start: PERIOD.start, end: T0 - 15 * DAY_MS },
      analyses,
    })

    expect(summary.plan).toBe('Luyện lại kỹ năng B.')
  })
})
