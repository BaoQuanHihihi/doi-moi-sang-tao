import { GenerateExamRequestSchema, type Mix, type Topic } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import {
  changeCount,
  createDraft,
  draftIssues,
  gradeOfSkills,
  parseSkillsParam,
  toggleSkills,
  topicState,
  toRequest,
} from './draft'

const topic = (id: string): Topic => ({
  id,
  grade: 6,
  order: 1,
  title: id,
  skills: ['a', 'b'].map((key) => ({
    id: `${id}.${key}`,
    topicId: id,
    title: key,
    description: key,
    examplePattern: key,
  })),
})
const TOPICS = [topic('g6.luy-thua'), topic('g6.phan-so')]
const MIX: Mix = {
  mcq: { easy: 2, medium: 2, hard: 1 },
  essay: { easy: 1, medium: 1, hard: 1 },
}
const context = { studentId: 'hs-1', kind: 'practice' as const, mix: MIX, topics: TOPICS }

describe('?skills=', () => {
  test('bỏ mã sai dạng và mã trùng', () => {
    expect(parseSkillsParam('g6.luy-thua.a,<script>,g6.luy-thua.a,g7.goc.b')).toEqual([
      'g6.luy-thua.a',
      'g7.goc.b',
    ])
    expect(parseSkillsParam(undefined)).toEqual([])
  })

  test('mở đúng lớp có nhiều lỗ hổng nhất, bằng nhau thì theo lớp của em', () => {
    expect(gradeOfSkills(['g6.luy-thua.a', 'g6.luy-thua.b', 'g7.goc.b'], 7)).toBe(6)
    expect(gradeOfSkills(['g6.luy-thua.a', 'g7.goc.b'], 7)).toBe(7)
    expect(gradeOfSkills([], 9)).toBe(9)
  })

  test('có kỹ năng sẵn thì là đề luyện', () => {
    expect(createDraft(6, ['g6.luy-thua.a']).kind).toBe('practice')
    expect(createDraft(6, []).kind).toBeNull()
  })
})

describe('chọn nội dung', () => {
  test('chọn từng kỹ năng rồi cả chủ đề, không trùng mã', () => {
    const one = toggleSkills([], ['g6.luy-thua.a'], true)
    expect(topicState(TOPICS[0] as Topic, one)).toBe('some')
    const all = toggleSkills(one, ['g6.luy-thua.a', 'g6.luy-thua.b'], true)
    expect(all).toHaveLength(2)
    expect(topicState(TOPICS[0] as Topic, all)).toBe('all')
    expect(toggleSkills(all, ['g6.luy-thua.a', 'g6.luy-thua.b'], false)).toEqual([])
  })
})

describe('cơ cấu câu hỏi', () => {
  test('không xuống dưới 0 và không vượt 20 câu', () => {
    expect(changeCount(MIX, 'mcq', 'hard', -5).mcq.hard).toBe(0)
    const full = changeCount(MIX, 'mcq', 'easy', 12)
    expect(full.mcq.easy).toBe(14)
    expect(changeCount(full, 'essay', 'easy', 1)).toBe(full)
  })
})

describe('kiểm tra và gửi yêu cầu', () => {
  test('báo đúng bước còn thiếu', () => {
    const empty: Mix = {
      mcq: { easy: 0, medium: 0, hard: 0 },
      essay: { easy: 1, medium: 0, hard: 0 },
    }
    expect(draftIssues(createDraft(6, []), TOPICS, empty).map((issue) => issue.step)).toEqual([
      'content',
      'mix',
    ])
    expect(draftIssues({ ...createDraft(6, []), customTopic: 'Hằng số' }, TOPICS, MIX)).toEqual([])
  })

  test('kỹ năng đã chọn ở lớp khác không tính là nội dung của lớp này', () => {
    const draft = { ...createDraft(6, ['g7.goc.b']), grade: 6 as const }
    expect(draftIssues(draft, TOPICS, MIX)[0]?.step).toBe('content')
    expect(toRequest(draft, { ...context, fileIds: [] }).skillIds).toEqual([])
  })

  test('chọn trọn chủ đề → không liệt kê kỹ năng; chọn lẻ → liệt kê hết, kể cả chủ đề trọn', () => {
    const whole = createDraft(6, ['g6.luy-thua.a', 'g6.luy-thua.b'])
    expect(toRequest(whole, { ...context, fileIds: [] })).toMatchObject({
      topicIds: ['g6.luy-thua'],
      skillIds: [],
    })
    const mixed = { ...whole, skillIds: [...whole.skillIds, 'g6.phan-so.b'] }
    expect(toRequest(mixed, { ...context, fileIds: [] })).toMatchObject({
      topicIds: ['g6.luy-thua', 'g6.phan-so'],
      skillIds: ['g6.luy-thua.a', 'g6.luy-thua.b', 'g6.phan-so.b'],
    })
  })

  test('ô để trống không được gửi; yêu cầu hợp lệ theo schema của API', () => {
    const request = toRequest(
      { ...createDraft(6, ['g6.luy-thua.a']), focusText: '  ', requestText: ' 45 phút ' },
      { ...context, fileIds: [] },
    )
    expect(request).not.toHaveProperty('focusText')
    expect(request.requestText).toBe('45 phút')
    expect(GenerateExamRequestSchema.safeParse(request).success).toBe(true)
  })
})
