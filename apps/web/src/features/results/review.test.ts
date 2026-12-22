import type { ExamDetail } from '@dvs/shared'
import { expect, test } from 'vitest'
import { essay, mcq } from '../exam/testing'
import { nextSkillsParam, reviewOf } from './review'

const detail = (statuses: readonly ('correct' | 'wrong' | 'skipped')[]): ExamDetail => {
  const questions = [mcq('1'), mcq('2'), essay('3', { skillId: 'g9.he-phuong-trinh.the' })]
  return {
    student: { id: 'hs', name: 'Bảo', grade: 9 },
    exam: {
      id: 'de',
      studentId: 'hs',
      kind: 'practice',
      title: 'Đề',
      gradeOfContent: 9,
      topicIds: [],
      skillIds: [],
      mix: { mcq: { easy: 2, medium: 0, hard: 0 }, essay: { easy: 0, medium: 1, hard: 0 } },
      attachments: [],
      rationale: [],
      suggestionReasons: [],
      provider: 'mock',
      model: 'mock',
      deep: false,
      createdAt: 1,
      questions,
    },
    grading:
      statuses.length === 0
        ? null
        : {
            examId: 'de',
            fit: 'ok',
            durationSec: 10,
            source: 'manual',
            gradedAt: 1,
            results: questions.map((question, index) => ({
              questionId: question.id,
              status: statuses[index] ?? 'correct',
            })),
          },
    analysis: null,
    verification: null,
  }
}

test('đề chưa chấm thì chưa có gì để xem', () => {
  expect(reviewOf(detail([]))).toBeNull()
})

test('tách câu cần xem lại và câu đúng, giữ số thứ tự trong đề', () => {
  const review = reviewOf(detail(['wrong', 'correct', 'skipped']))
  expect(review).toMatchObject({ correct: 1, total: 3 })
  expect(review?.missed.map((item) => item.number)).toEqual([1, 3])
  expect(review?.passed.map((item) => item.number)).toEqual([2])
})

test('đề kế tiếp mở sẵn kỹ năng của các câu chưa đúng, không lặp', () => {
  const review = reviewOf(detail(['wrong', 'wrong', 'skipped']))
  expect(review && nextSkillsParam(review)).toBe(
    'g9.he-phuong-trinh.cong-dai-so,g9.he-phuong-trinh.the',
  )
  const perfect = reviewOf(detail(['correct', 'correct', 'correct']))
  expect(perfect && nextSkillsParam(perfect)).toBeUndefined()
})
