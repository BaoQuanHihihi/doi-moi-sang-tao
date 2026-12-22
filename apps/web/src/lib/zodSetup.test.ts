import { describe, expect, test } from 'vitest'
import { z } from 'zod'
import './zodSetup'

describe('cấu hình Zod của web', () => {
  test('lỗi không có lời nhắn riêng cũng hiện bằng tiếng Việt', () => {
    const result = z.string().max(1).safeParse('quá dài')
    expect(result.error?.issues[0]?.message).toMatch(/^Quá lớn/)
  })
})
