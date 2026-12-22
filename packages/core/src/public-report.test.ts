import type { PublicReport } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import { accuracyOf, publicReportPreview } from './public-report'

const report = (patch: Partial<PublicReport> = {}): PublicReport => ({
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
    expect(accuracyOf(report())).toEqual({ start: 50, end: 88, trend: 'up' })
    expect(accuracyOf(report({ accuracyStart: 0.9 }))?.trend).toBe('down')
    expect(accuracyOf(report({ accuracyStart: 0.876 }))?.trend).toBe('flat')
  })

  test('chưa đủ hai đề thì không so sánh', () => {
    expect(accuracyOf(report({ accuracyStart: null, accuracyEnd: null }))).toBeNull()
  })
})

describe('publicReportPreview', () => {
  test('chỉ dùng tên gọi và số liệu của phiếu', () => {
    expect(publicReportPreview(report())).toEqual({
      title: 'Phiếu liên lạc môn Toán của Hân',
      description:
        '3 đề đã chấm trong kỳ, tỉ lệ đúng từ 50% đến 88%. Mở để xem lời nhắn của gia sư.',
    })
  })

  test('không có tỉ lệ đúng thì bỏ hẳn vế đó', () => {
    const preview = publicReportPreview(report({ accuracyStart: null, accuracyEnd: null }))
    expect(preview.description).toBe('3 đề đã chấm trong kỳ. Mở để xem lời nhắn của gia sư.')
  })
})
