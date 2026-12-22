import type { PublicReport } from '@dvs/shared'
import { expect, test } from 'vitest'
import { clustersOf, periodText } from './describe'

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

test('clustersOf gộp Đã lấp với Vững, bỏ nhóm trống', () => {
  expect(clustersOf(publicReport()).map(({ key, count }) => [key, count])).toEqual([
    ['secured', 5],
    ['practicing', 4],
  ])
})

test('periodText chỉ ghi năm hai lần khi kỳ báo cáo vắt qua năm mới', () => {
  const day = (text: string) => Date.parse(`${text}T12:00:00+07:00`)
  const period = (start: string, end: string) =>
    periodText(publicReport({ periodStart: day(start), periodEnd: day(end) }))
  expect(period('2026-11-22', '2026-12-20')).toBe('22/11 đến 20/12/2026')
  expect(period('2026-12-20', '2027-01-17')).toBe('20/12/2026 đến 17/1/2027')
})
