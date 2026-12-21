import { HISTORY_DIGEST_MAX } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import { historyDigest, topicLabelOf } from './history-digest'
import { DAY_MS, ERROR_A, gradedExam, SKILL_A, SKILL_B, T0 } from './testing'

describe('historyDigest', () => {
  test('returns an empty string without graded exams', () => {
    expect(historyDigest([])).toBe('')
  })

  test('summarizes an exam with score, fit, per-question results and notes', () => {
    const exam = gradedExam({
      fit: 'hard',
      topicIds: ['g6.luy-thua'],
      cases: [
        { status: 'correct', level: 'easy', skillId: SKILL_A },
        { status: 'wrong', level: 'hard', skillId: SKILL_B, note: 'Em cộng cả cơ số' },
      ],
      analysis: { overview: 'Em nhầm lũy thừa với phép nhân.', patterns: [] },
    })

    expect(historyDigest([exam]).split('\n')).toEqual([
      'Đề ngày 18/12 (Lũy thừa với số mũ tự nhiên): đúng 1/2, gia sư nhận xét: Quá khó.',
      '  - [Dễ] Viết tích các thừa số bằng nhau dưới dạng lũy thừa → Đúng. Ghi chú: Không ghi chú',
      '  - [Khó] Tính giá trị của một lũy thừa → Sai. Ghi chú: Em cộng cả cơ số',
      '  Nhận định trước đó: Em nhầm lũy thừa với phép nhân.',
    ])
  })

  test('says the exam has not been rated when there is no fit', () => {
    const exam = gradedExam({ fit: null, cases: ['correct'] })

    expect(historyDigest([exam])).toContain('gia sư nhận xét: chưa nhận xét.')
  })

  test('falls back to the label of the chosen common error when there is no note', () => {
    const exam = gradedExam({ cases: [{ status: 'wrong', errorId: ERROR_A }] })

    expect(historyDigest([exam])).toContain('Ghi chú: Lấy số dấu nhân làm số mũ')
  })

  test('uses "Không ghi chú" for an unknown error id and keeps a one-line note', () => {
    const exam = gradedExam({
      cases: [
        { status: 'wrong', errorId: 'loi-rieng-cua-gia-su' },
        { status: 'skipped', note: '  làm\nquá   chậm ' },
      ],
    })

    const lines = historyDigest([exam]).split('\n')

    expect(lines[1]).toContain('→ Sai. Ghi chú: Không ghi chú')
    expect(lines[2]).toContain('→ Bỏ trống. Ghi chú: làm quá chậm')
  })

  test('reports a question without a result as skipped', () => {
    const exam = gradedExam({ cases: ['correct', 'correct'] })
    const partial = {
      ...exam,
      grading: { ...exam.grading, results: exam.grading.results.slice(0, 1) },
    }

    expect(historyDigest([partial])).toContain('→ Bỏ trống')
  })

  test('uses only the two most recently graded exams, newest first', () => {
    const exams = [
      gradedExam({ id: 'a', gradedAt: T0 - 10 * DAY_MS, title: 'cũ nhất', cases: ['correct'] }),
      gradedExam({ id: 'b', gradedAt: T0 - DAY_MS, title: 'giữa', cases: ['correct'] }),
      gradedExam({ id: 'c', gradedAt: T0, title: 'mới nhất', cases: ['correct'] }),
    ]

    const digest = historyDigest(exams)

    expect(digest).not.toContain('cũ nhất')
    expect(digest.indexOf('mới nhất')).toBeLessThan(digest.indexOf('giữa'))
    expect(digest).toContain('Đề ngày 17/12 (giữa)')
  })

  test('keeps whole lines and ends with an ellipsis when over the limit', () => {
    const exam = gradedExam({
      cases: Array.from({ length: 20 }, () => ({
        status: 'wrong' as const,
        note: 'x'.repeat(300),
      })),
    })

    const digest = historyDigest([exam, { ...exam, exam: { ...exam.exam, id: 'e2' } }])

    expect(digest.length).toBeLessThanOrEqual(HISTORY_DIGEST_MAX)
    expect(digest.endsWith('\n…')).toBe(true)
    expect(
      digest
        .split('\n')
        .slice(0, -1)
        .every((l) => l.startsWith('Đề ngày') || l.startsWith('  - ')),
    ).toBe(true)
  })

  test('hard-truncates when even the first line is longer than the limit', () => {
    const exam = gradedExam({ title: 'T'.repeat(HISTORY_DIGEST_MAX + 100), cases: ['correct'] })

    const digest = historyDigest([exam])

    expect(digest.length).toBe(HISTORY_DIGEST_MAX)
    expect(digest.endsWith('…')).toBe(true)
  })
})

describe('topicLabelOf', () => {
  test('joins catalogue topic titles and the custom topic', () => {
    const { exam } = gradedExam({
      cases: ['correct'],
      topicIds: ['g6.luy-thua', 'g6.phan-so'],
      customTopic: 'Toán đố',
    })

    expect(topicLabelOf(exam)).toBe('Lũy thừa với số mũ tự nhiên, Phân số, Toán đố')
  })

  test('keeps an unknown topic id as is', () => {
    const { exam } = gradedExam({ cases: ['correct'], topicIds: ['g6.khong-co'] })

    expect(topicLabelOf(exam)).toBe('g6.khong-co')
  })

  test('falls back to the exam title when there is no topic', () => {
    const { exam } = gradedExam({ cases: ['correct'], title: 'Đề tự ghép', topicIds: [] })

    expect(topicLabelOf(exam)).toBe('Đề tự ghép')
  })
})
