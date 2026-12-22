import type { Mix } from '@dvs/shared'
import { describe, expect, it } from 'vitest'
import { loadMockData } from './loader'
import { type PickRequest, pickQuestions } from './pick'

const { questions } = loadMockData()
const none: Mix = { mcq: { easy: 0, medium: 0, hard: 0 }, essay: { easy: 0, medium: 0, hard: 0 } }

function request(overrides: Partial<PickRequest>): PickRequest {
  return {
    grade: 6,
    topicIds: ['g6.luy-thua'],
    skillIds: [],
    gapSkillIds: [],
    mix: { ...none, mcq: { easy: 1, medium: 0, hard: 0 } },
    recent: [],
    spreadSkills: false,
    seed: 1,
    ...overrides,
  }
}

describe('pickQuestions', () => {
  it('ưu tiên kỹ năng gia sư chọn', () => {
    const result = pickQuestions(questions, request({ skillIds: ['g6.luy-thua.viet-luy-thua'] }))
    expect(result.questions.map((q) => q.skillId)).toEqual(['g6.luy-thua.viet-luy-thua'])
  })

  it('ưu tiên kỹ năng đang hổng', () => {
    for (const seed of [1, 2, 3, 4]) {
      const result = pickQuestions(
        questions,
        request({ seed, gapSkillIds: ['g6.luy-thua.tinh-gia-tri'] }),
      )
      expect(result.questions[0]?.skillId).toBe('g6.luy-thua.tinh-gia-tri')
    }
  })

  it('ưu tiên câu có target khớp "Gia sư muốn tập trung"', () => {
    const mix: Mix = { ...none, mcq: { easy: 0, medium: 0, hard: 1 } }
    const result = pickQuestions(questions, request({ mix, focusText: 'so sánh hai lũy thừa' }))
    expect(result.questions[0]?.skillId).toBe('g6.luy-thua.so-sanh')
  })

  it('tránh câu đã giao; hết câu mới thì lấy câu giao lâu nhất', () => {
    const [newer, older] = questions.filter(
      (q) => q.topicId === 'g6.luy-thua' && q.type === 'mcq' && q.level === 'easy',
    )
    if (!newer || !older) throw new Error('Thiếu câu mẫu')
    const pool = [newer, older]
    const avoid = pickQuestions(
      pool,
      request({ recent: [{ sourceId: newer.id, text: newer.text }] }),
    )
    expect(avoid.questions[0]?.id).toBe(older.id)
    const reuse = pickQuestions(
      pool,
      request({
        recent: [{ sourceId: newer.id, text: newer.text }, { text: older.text }],
      }),
    )
    expect(reuse.questions[0]?.id).toBe(older.id)
  })

  it('kho không đủ → báo thiếu, không lặp câu', () => {
    const mix: Mix = { ...none, essay: { easy: 5, medium: 0, hard: 0 } }
    const pool = questions
      .filter((q) => q.topicId === 'g6.luy-thua' && q.type === 'essay' && q.level === 'easy')
      .slice(0, 2)
    const result = pickQuestions(pool, request({ mix }))
    expect(result.questions).toHaveLength(2)
    expect(result.missing.essay.easy).toBe(3)
  })
})
