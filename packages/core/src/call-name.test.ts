import { describe, expect, test } from 'vitest'
import { callName } from './call-name'

describe('callName', () => {
  test.each([
    ['Minh An', 'Minh An'],
    ['An', 'An'],
    ['Nguyễn Minh An', 'Minh An'],
    ['Nguyễn An', 'An'],
    ['Lê An', 'An'],
    ['Đỗ Khang', 'Khang'],
    ['Trần Thị Mai', 'Mai'],
    ['Lê Văn Tám', 'Tám'],
    ['Nguyễn Hoàng Gia Hân', 'Gia Hân'],
    ['Hoàng Anh', 'Hoàng Anh'],
    ['  Lê   Quốc  Bảo ', 'Quốc Bảo'],
  ])('%s → %s', (input, expected) => {
    expect(callName(input)).toBe(expected)
  })

  test('nhận cả tên gõ bằng Unicode tổ hợp (NFD)', () => {
    expect(callName('Nguyễn An'.normalize('NFD'))).toBe('An')
  })
})
