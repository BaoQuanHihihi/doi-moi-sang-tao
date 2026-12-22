import type { SkillStatus } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import {
  examOutcomes,
  gradesOf,
  latestChange,
  type MapAttempt,
  type MapTopic,
  visibleTopics,
} from './model'

const attempt = (day: number, status: MapAttempt['status']): MapAttempt => ({
  examId: `de-${day}`,
  examTitle: `Đề ${day}`,
  gradedAt: day,
  status,
})

const skill = (skillId: string, status: SkillStatus, history: MapAttempt[] = []) => ({
  skillId,
  title: skillId,
  status,
  history,
})

const topic = (topicId: string, grade: 6 | 7, skills: MapTopic['skills']): MapTopic => ({
  topicId,
  title: topicId,
  grade,
  skills,
})

describe('visibleTopics', () => {
  const topics = [
    topic('trong', 7, [skill('a', 'untested')]),
    topic('co-bai', 7, [skill('b', 'gap', [attempt(1, 'wrong')])]),
    topic('lop-6', 6, [skill('c', 'filling', [attempt(1, 'correct')])]),
  ]
  const ids = (list: MapTopic[]) => list.map(({ topicId }) => topicId)

  test('chủ đề đã có bài làm lên trước, còn lại giữ thứ tự chương trình', () => {
    expect(ids(visibleTopics(topics, { grade: null, topicId: null }))).toEqual([
      'co-bai',
      'lop-6',
      'trong',
    ])
  })

  test('lọc theo lớp rồi theo chủ đề', () => {
    expect(ids(visibleTopics(topics, { grade: 7, topicId: null }))).toEqual(['co-bai', 'trong'])
    expect(ids(visibleTopics(topics, { grade: null, topicId: 'lop-6' }))).toEqual(['lop-6'])
    expect(gradesOf(topics)).toEqual([6, 7])
  })
})

test('examOutcomes: một đề có nhiều câu cùng kỹ năng chỉ đúng khi mọi câu đều đúng', () => {
  expect(
    examOutcomes([
      attempt(1, 'correct'),
      attempt(1, 'wrong'),
      attempt(2, 'correct'),
      attempt(2, 'skipped'),
      attempt(3, 'correct'),
    ]),
  ).toEqual(['wrong', 'skipped', 'correct'])
})

describe('latestChange', () => {
  test('chỉ liệt kê kỹ năng đổi trạng thái vì đề gần nhất, kèm trạng thái cũ', () => {
    const change = latestChange([
      topic('t', 6, [
        skill('lap-xong', 'filled', [
          attempt(1, 'wrong'),
          attempt(2, 'correct'),
          attempt(3, 'correct'),
        ]),
        skill('van-hong', 'gap', [attempt(1, 'wrong'), attempt(3, 'wrong')]),
        skill('moi', 'filling', [attempt(3, 'correct')]),
        skill('khong-co-trong-de', 'gap', [attempt(2, 'wrong')]),
        skill('trong', 'untested'),
      ]),
    ])
    expect(change).toMatchObject({ examId: 'de-3', gradedAt: 3 })
    expect([...(change?.previous ?? [])]).toEqual([
      ['lap-xong', 'filling'],
      ['moi', 'untested'],
    ])
  })

  test('chưa chấm đề nào thì không có thay đổi', () => {
    expect(latestChange([topic('t', 6, [skill('a', 'untested')])])).toBeNull()
  })
})
