import type { ExamListItem, SkillMap } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import { accuracyByStudent, filterStudents, latestGraded, rankGaps, selectGaps } from './insights'

type Status = 'correct' | 'wrong' | 'skipped'

const skill = (skillId: string, status: 'gap' | 'filled', results: Status[]) => ({
  skillId,
  title: skillId,
  status,
  history: results.map((result, index) => ({
    examId: `de-${index}`,
    examTitle: 'Đề',
    gradedAt: index + 1,
    status: result,
  })),
})

const exam = (id: string, studentId: string, gradedAt: number | null, accuracy = 0.5) =>
  ({
    id,
    studentId,
    graded: gradedAt === null ? null : { gradedAt, accuracy },
  }) as ExamListItem

describe('rankGaps', () => {
  test('chỉ lấy kỹ năng đang hổng, sai nhiều hơn đứng trước, rồi tới tỉ lệ sai', () => {
    const map = {
      topics: [
        {
          title: 'Lũy thừa',
          skills: [
            skill('sai-1-tren-2', 'gap', ['correct', 'wrong']),
            skill('da-lap', 'filled', ['wrong', 'correct', 'correct']),
            skill('sai-2', 'gap', ['wrong', 'skipped']),
          ],
        },
        { title: 'Phân số', skills: [skill('sai-1-tren-1', 'gap', ['wrong'])] },
      ],
    } as unknown as SkillMap
    expect(rankGaps(map).map((gap) => gap.skillId)).toEqual([
      'sai-2',
      'sai-1-tren-1',
      'sai-1-tren-2',
    ])
    expect(rankGaps(map)[0]).toMatchObject({ topicTitle: 'Lũy thừa', missed: 2, attempts: 2 })
  })
})

test('selectGaps: lấy lớp hổng nhiều nhất, báo số kỹ năng của lớp khác', () => {
  const gaps = ['g6.a.x', 'g7.b.y', 'g6.a.z'].map((skillId) => ({
    skillId,
    title: skillId,
    topicTitle: '',
    missed: 1,
    attempts: 1,
    lastAt: 1,
  }))
  expect(selectGaps(gaps, 7)).toEqual({
    skillIds: ['g6.a.x', 'g6.a.z'],
    grade: 6,
    otherCount: 1,
  })
})

describe('đề đã chấm', () => {
  const exams = [exam('moi', 'a', 9, 0.8), exam('chua', 'a', null), exam('cu', 'a', 3, 0.4)]

  test('chuỗi tỉ lệ đúng đi từ cũ tới mới, tách theo từng em', () => {
    const series = accuracyByStudent([...exams, exam('khac', 'b', 1, 1)])
    expect(series.get('a')).toEqual([0.4, 0.8])
    expect(series.get('b')).toEqual([1])
  })

  test('đề chấm gần nhất; chưa chấm đề nào thì không có', () => {
    expect(latestGraded(exams)?.id).toBe('moi')
    expect(latestGraded([exam('chua', 'a', null)])).toBeUndefined()
  })
})

describe('filterStudents', () => {
  const students = [
    { name: 'Minh An', grade: 6 as const },
    { name: 'Đỗ Bảo', grade: 9 as const },
  ]
  test('tìm không dấu, kết hợp với lọc lớp', () => {
    expect(filterStudents(students, { query: ' do bao ', grade: null })).toEqual([students[1]])
    expect(filterStudents(students, { query: 'an', grade: 9 })).toEqual([])
    expect(filterStudents(students, { query: '', grade: 6 })).toEqual([students[0]])
  })
})
