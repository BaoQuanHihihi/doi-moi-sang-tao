import type { Dashboard, ExamListItem } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import { recentActivities } from './activity'
import { summarizeToday } from './summary'

const exam = (id: string, createdAt: number, gradedAt?: number): ExamListItem => ({
  id,
  studentId: 'hs',
  studentName: 'Minh An',
  kind: 'practice',
  title: id,
  gradeOfContent: 6,
  topicIds: [],
  createdAt,
  questionCount: 8,
  mismatchCount: 0,
  graded:
    gradedAt === undefined
      ? null
      : { correct: 5, wrong: 3, skipped: 0, accuracy: 0.625, fit: 'ok', gradedAt },
})

test('recentActivities gộp soạn và chấm, mới nhất trước, có giới hạn', () => {
  const activities = recentActivities([exam('a', 10, 40), exam('b', 30)], 2)
  expect(activities.map(({ kind, exam: { id } }) => `${kind}:${id}`)).toEqual([
    'graded:a',
    'created:b',
  ])
})

describe('summarizeToday', () => {
  const dashboard = (attention: number, ungraded: number): Dashboard => ({
    stats: { studentCount: 3, examsThisWeek: 1, averageGradingSec: 90, skillsFilled30Days: 2 },
    attention: Array.from({ length: attention }, (_, index) => ({
      student: { id: `${index}`, name: 'Em', grade: 6, avatarColor: 'red' },
      reasons: ['inactive'],
      lastExamAt: null,
    })),
    ungradedExams: Array.from({ length: ungraded }, (_, index) => exam(`${index}`, 1)),
  })

  test.each([
    [2, 1, 'Có 1 đề chờ chấm và 2 em cần chú ý.'],
    [0, 3, 'Có 3 đề chờ chấm.'],
    [1, 0, 'Có 1 em cần chú ý.'],
    [0, 0, 'Không có việc nào đang chờ.'],
  ])('%i em, %i đề → %s', (attention, ungraded, text) => {
    expect(summarizeToday(dashboard(attention, ungraded))).toBe(text)
  })
})
