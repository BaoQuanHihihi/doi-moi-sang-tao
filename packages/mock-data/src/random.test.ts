import { describe, expect, it } from 'vitest'
import { createRng, hashString, pickWeighted, shuffle, vietnamDayKey } from './random'

describe('random', () => {
  it('cùng hạt giống → cùng dãy số', () => {
    const a = createRng(hashString('hs-1|2026-12-22'))
    const b = createRng(hashString('hs-1|2026-12-22'))
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
    expect(hashString('a')).not.toBe(hashString('b'))
  })

  it('shuffle trả mảng mới, giữ đủ phần tử', () => {
    const items = [1, 2, 3, 4, 5]
    const shuffled = shuffle(items, createRng(1))
    expect(items).toEqual([1, 2, 3, 4, 5])
    expect([...shuffled].sort()).toEqual(items)
  })

  it('pickWeighted theo trọng số', () => {
    expect(pickWeighted([], () => 1, createRng(1))).toBeUndefined()
    expect(pickWeighted(['a', 'b'], (item) => (item === 'b' ? 1 : 0), createRng(7))).toBe('b')
  })

  it('ngày theo giờ Việt Nam (UTC+7)', () => {
    expect(vietnamDayKey(Date.UTC(2026, 11, 21, 16, 59))).toBe('2026-12-21')
    expect(vietnamDayKey(Date.UTC(2026, 11, 21, 17, 0))).toBe('2026-12-22')
  })
})
