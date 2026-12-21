import type { ReportSummary } from '@dvs/shared'
import { describe, expect, it } from 'vitest'
import { findUnsupportedNumbers, formatPercent, formatVietnamDate } from './facts'

const summary: ReportSummary = {
  displayName: 'Gia Hân',
  grade: 9,
  periodStart: Date.UTC(2026, 10, 1),
  periodEnd: Date.UTC(2026, 10, 29),
  examCount: 5,
  accuracyStart: 0.5,
  accuracyEnd: 0.75,
  filledSkills: [{ skillId: 'g9.can-thuc.can-bac-hai', title: 'Căn bậc hai' }],
  practicingSkills: [],
  gapSkills: [],
  skillCounts: { untested: 0, gap: 2, filling: 1, filled: 1, solid: 0 },
  plan: 'Ôn 2 dạng bài hệ phương trình',
}

describe('facts', () => {
  it('định dạng phần trăm và ngày theo giờ Việt Nam', () => {
    expect(formatPercent(0.725)).toBe('73%')
    expect(formatVietnamDate(Date.UTC(2026, 10, 30, 18))).toBe('01/12')
  })

  it('chấp nhận số có trong ReportSummary (kể cả chênh lệch, số tuần, kế hoạch, lớp 10)', () => {
    const message =
      'Trong 4 tuần (28 ngày) em làm 5 đề, tỉ lệ đúng tăng 25%, từ 50% lên 75%. Tuần tới ôn 2 dạng, chuẩn bị thi vào lớp 10.'
    expect(findUnsupportedNumbers(message, summary)).toEqual([])
  })

  it('phát hiện số bịa', () => {
    expect(findUnsupportedNumbers('Em đạt 9,5 điểm và đúng 90%.', summary)).toEqual(['9.5', '90'])
  })
})
