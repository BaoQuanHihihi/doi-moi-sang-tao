import { expect, test } from 'vitest'
import { NO_FILTERS, toBankFilter, withGradeFilter } from './bankFilter'

test('chỉ gửi trường đang lọc; phân biệt cả chủ đề với một kỹ năng', () => {
  expect(toBankFilter({ ...NO_FILTERS, query: '  ' })).toEqual({})
  expect(
    toBankFilter({ query: ' căn ', grade: 9, level: 'hard', type: 'essay', scope: 'g9.can-thuc' }),
  ).toEqual({ q: 'căn', grade: '9', level: 'hard', type: 'essay', topicId: 'g9.can-thuc' })
  expect(toBankFilter({ ...NO_FILTERS, scope: 'g9.can-thuc.rut-gon' })).toEqual({
    skillId: 'g9.can-thuc.rut-gon',
  })
})

test('đổi lớp thì bỏ kỹ năng của lớp khác, giữ kỹ năng cùng lớp', () => {
  const filters = { ...NO_FILTERS, scope: 'g9.can-thuc' }
  expect(withGradeFilter(filters, 8).scope).toBe('')
  expect(withGradeFilter(filters, 9).scope).toBe('g9.can-thuc')
  expect(withGradeFilter(filters, null).scope).toBe('g9.can-thuc')
})
