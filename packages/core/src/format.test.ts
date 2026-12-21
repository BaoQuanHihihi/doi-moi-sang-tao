import { describe, expect, test } from 'vitest'
import { formatDayMonth } from './format'

describe('formatDayMonth', () => {
  test('formats day and month with zero padding', () => {
    expect(formatDayMonth(Date.UTC(2026, 11, 18, 5))).toBe('18/12')
    expect(formatDayMonth(Date.UTC(2026, 0, 5, 5))).toBe('05/01')
  })

  test('uses Vietnam time (UTC+7) rather than UTC', () => {
    // 17:30 UTC ngày 31/12 đã là 00:30 ngày 01/01 ở Việt Nam.
    expect(formatDayMonth(Date.UTC(2026, 11, 31, 17, 30))).toBe('01/01')
    // 16:59 UTC vẫn là 23:59 cùng ngày.
    expect(formatDayMonth(Date.UTC(2026, 11, 31, 16, 59))).toBe('31/12')
  })
})
