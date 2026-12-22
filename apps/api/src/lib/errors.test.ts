import { DrizzleQueryError } from 'drizzle-orm/errors'
import { describe, expect, test } from 'vitest'
import { loggable } from './errors'

describe('loggable', () => {
  test('lỗi truy vấn chỉ ghi câu SQL và nguyên nhân, không ghi giá trị', () => {
    const error = new DrizzleQueryError(
      'select * from reports where share_token = ?',
      ['ma-chia-se-bi-mat'],
      new Error('SQLITE_BUSY: database is locked'),
    )
    const logged = String(loggable(error))
    expect(logged).not.toContain('ma-chia-se-bi-mat')
    expect(logged).toContain('share_token = ?')
    expect(logged).toContain('SQLITE_BUSY')
  })

  test('lỗi khác giữ nguyên để còn dấu vết gỡ lỗi', () => {
    const error = new Error('đọc file hỏng')
    expect(loggable(error)).toBe(error)
  })
})
