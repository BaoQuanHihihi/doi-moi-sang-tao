import type { PublicReport } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import { accuracyOf, clustersOf, openGraphOf, periodText } from './describe'

const publicReport = (patch: Partial<PublicReport> = {}): PublicReport => ({
  displayName: 'Hân',
  grade: 7,
  periodStart: 1,
  periodEnd: 2,
  examCount: 3,
  accuracyStart: 0.5,
  accuracyEnd: 0.875,
  filledSkills: [],
  practicingSkills: [],
  gapSkills: [],
  skillCounts: { untested: 0, gap: 0, filling: 4, filled: 2, solid: 3 },
  plan: null,
  message: 'Chào anh chị',
  createdAt: 2,
  ...patch,
})

describe('accuracyOf', () => {
  test('hướng mũi tên theo đúng hai con số đã làm tròn', () => {
    expect(accuracyOf(publicReport())).toEqual({ start: 50, end: 88, trend: 'up' })
    expect(accuracyOf(publicReport({ accuracyStart: 0.9 }))?.trend).toBe('down')
    expect(accuracyOf(publicReport({ accuracyStart: 0.876 }))?.trend).toBe('flat')
  })

  test('chưa đủ hai đề thì không so sánh', () => {
    expect(accuracyOf(publicReport({ accuracyStart: null, accuracyEnd: null }))).toBeNull()
  })
})

test('clustersOf gộp Đã lấp với Vững, bỏ nhóm trống', () => {
  expect(clustersOf(publicReport()).map(({ key, count }) => [key, count])).toEqual([
    ['secured', 5],
    ['practicing', 4],
  ])
})

test('openGraphOf chỉ dùng tên gọi và số liệu của phiếu', () => {
  expect(openGraphOf(publicReport())).toEqual({
    title: 'Phiếu liên lạc môn Toán của Hân',
    description: '3 đề đã chấm trong kỳ, tỉ lệ đúng từ 50% đến 88%. Mở để xem lời nhắn của gia sư.',
  })
})

test('periodText chỉ ghi năm hai lần khi kỳ báo cáo vắt qua năm mới', () => {
  const day = (text: string) => Date.parse(`${text}T12:00:00+07:00`)
  const period = (start: string, end: string) =>
    periodText(publicReport({ periodStart: day(start), periodEnd: day(end) }))
  expect(period('2026-11-22', '2026-12-20')).toBe('22/11 đến 20/12/2026')
  expect(period('2026-12-20', '2027-01-17')).toBe('20/12/2026 đến 17/1/2027')
})
