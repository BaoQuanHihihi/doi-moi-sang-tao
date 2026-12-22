import { describe, expect, test } from 'vitest'
import {
  formatDaysAgo,
  formatDuration,
  formatFileSize,
  formatLongDate,
  formatPercent,
  formatShortDate,
  initialOf,
  searchText,
} from './format'
import { safeRedirect } from './redirect'

/** 0 giờ 30 ngày 22/12/2026 ở Việt Nam, vẫn là 21/12 theo UTC. */
const NOW = Date.UTC(2026, 11, 21, 17, 30)
const HOUR = 60 * 60 * 1000

describe('ngày giờ theo Việt Nam', () => {
  test('ngày dài và ngày ngắn', () => {
    expect(formatLongDate(NOW)).toBe('Thứ Ba, 22 tháng 12')
    expect(formatShortDate(NOW)).toBe('22/12')
  })

  test('đếm theo ngày lịch chứ không theo 24 giờ', () => {
    expect(formatDaysAgo(NOW, NOW)).toBe('hôm nay')
    expect(formatDaysAgo(NOW - HOUR, NOW)).toBe('hôm qua')
    expect(formatDaysAgo(NOW - 5 * 24 * HOUR, NOW)).toBe('5 ngày trước')
  })

  test('đồng hồ máy chủ nhanh hơn vài phút không ra số âm', () => {
    expect(formatDaysAgo(NOW + 24 * HOUR, NOW)).toBe('hôm nay')
  })
})

test.each([
  [45, '45 giây'],
  [72, '1 phút 12 giây'],
  [120, '2 phút'],
])('formatDuration(%i) = %s', (seconds, text) => {
  expect(formatDuration(seconds)).toBe(text)
})

test('formatPercent làm tròn', () => {
  expect(formatPercent(0.625)).toBe('63%')
  expect(formatPercent(1)).toBe('100%')
})

test.each([
  [12, '1 KB'],
  [1536, '2 KB'],
  [2.5 * 1024 * 1024, '2,5 MB'],
])('formatFileSize(%i) = %s', (bytes, text) => {
  expect(formatFileSize(bytes)).toBe(text)
})

test('initialOf lấy chữ đầu của tên gọi', () => {
  expect(initialOf('Nguyễn Minh Ân')).toBe('Â')
  expect(initialOf('  đạt ')).toBe('Đ')
  expect(initialOf('')).toBe('?')
})

test('searchText bỏ dấu và chữ hoa', () => {
  expect(searchText('Đỗ Minh Ân')).toBe('do minh an')
})

describe('safeRedirect', () => {
  test('nhận đường dẫn trong ứng dụng, giữ truy vấn', () => {
    expect(safeRedirect('/hoc-sinh/1/soan-de?skills=a#x')).toBe('/hoc-sinh/1/soan-de?skills=a#x')
  })

  test.each([
    '//evil.com',
    '/\\evil.com',
    '/..//evil.com',
    '/%2e%2e//evil.com',
    '/\t/evil.com',
    'https://evil.com',
    'javascript:alert(1)',
    '',
    5,
    undefined,
  ])('từ chối %j', (value) => {
    expect(safeRedirect(value)).toBeUndefined()
  })
})
