import { describe, expect, test } from 'vitest'
import { rangeOfWeeks, resolvePeriod } from './period'
import { changesOf, draftOf, messageError, shareStateOf } from './reportDraft'
import { report } from './testing'

/** 22/12/2026, 3 giờ sáng ở Việt Nam: vẫn còn là ngày 21 theo giờ UTC. */
const NOW = Date.UTC(2026, 11, 21, 20)
const vn = (text: string) => Date.parse(`${text}+07:00`)

describe('resolvePeriod', () => {
  test('4 tuần: từ đầu ngày cách đây 28 ngày theo giờ Việt Nam tới hiện tại', () => {
    expect(resolvePeriod(4, { from: '', to: '' }, NOW)).toEqual({
      period: { periodStart: vn('2026-11-24T00:00:00'), periodEnd: NOW },
    })
    expect(rangeOfWeeks(4, NOW)).toEqual({ from: '2026-11-24', to: '2026-12-22' })
  })

  test('tự chọn: lấy trọn ngày cuối', () => {
    expect(resolvePeriod('custom', { from: '2026-12-01', to: '2026-12-10' }, NOW)).toEqual({
      period: {
        periodStart: vn('2026-12-01T00:00:00'),
        periodEnd: vn('2026-12-10T23:59:59.999'),
      },
    })
  })

  test.each([
    [{ from: '', to: '2026-12-10' }, 'Chọn đủ ngày bắt đầu và ngày kết thúc.'],
    [{ from: '2026-12-11', to: '2026-12-10' }, 'Ngày bắt đầu phải trước ngày kết thúc.'],
    [{ from: '2026-12-25', to: '2026-12-26' }, 'Ngày bắt đầu chưa tới.'],
  ])('khoảng không hợp lệ %o', (range, error) => {
    expect(resolvePeriod('custom', range, NOW)).toEqual({ error })
  })
})

describe('bản nháp báo cáo', () => {
  test('chưa sửa gì, hoặc chỉ thừa khoảng trắng, thì không có gì để lưu', () => {
    const saved = report()
    expect(changesOf(saved, draftOf(saved))).toBeNull()
    expect(changesOf(saved, { ...draftOf(saved), message: 'Chào anh chị \n' })).toBeNull()
  })

  test('chỉ gửi phần đã đổi; tắt hoặc xóa trắng kế hoạch là ẩn', () => {
    const saved = report()
    const draft = draftOf(saved)
    expect(changesOf(saved, { ...draft, message: 'Tin mới' })).toEqual({ message: 'Tin mới' })
    expect(changesOf(saved, { ...draft, showPlan: false })).toEqual({ plan: null })
    expect(changesOf(saved, { ...draft, plan: '  ' })).toEqual({ plan: null })
    const hidden = report({}, null)
    expect(changesOf(hidden, { ...draftOf(hidden), showPlan: true })).toBeNull()
  })

  test('tin nhắn trống hoặc quá 900 ký tự thì chưa gửi được', () => {
    expect(messageError('  ')).toBe('Tin nhắn đang trống.')
    expect(messageError('a'.repeat(900))).toBeUndefined()
    expect(messageError('a'.repeat(903))).toMatch(/Dài quá 3 ký tự/)
  })

  test('trạng thái chia sẻ', () => {
    expect(shareStateOf(report())).toBe('private')
    expect(shareStateOf(report({ shareToken: 'x' }))).toBe('shared')
    expect(shareStateOf(report({ shareToken: 'x', revokedAt: 5 }))).toBe('revoked')
  })
})
