import { ComposeExamSchema, EXAM_MAX_QUESTIONS } from '@dvs/shared'
import { expect, test } from 'vitest'
import {
  addItem,
  EMPTY_DRAFT,
  insertItem,
  missingStep,
  removeItem,
  reorderItems,
  suggestedTitle,
  toComposeRequest,
} from './composeDraft'
import { bankItem } from './testing'

const mcq = (id: string) => bankItem(id)
const essay = (id: string) => bankItem(id, { type: 'essay', choices: null })
const idsOf = (items: readonly { id: string }[]) => items.map(({ id }) => id)

test('bấm Thêm: trắc nghiệm đứng trước tự luận, câu mới ở cuối nhóm cùng loại', () => {
  const items = [essay('t1'), mcq('n1'), essay('t2'), mcq('n2')].reduce(addItem, EMPTY_DRAFT.items)
  expect(idsOf(items)).toEqual(['n1', 'n2', 't1', 't2'])
})

test('kéo thả chèn đúng vị trí; câu đã có trong đề thì không thêm lần nữa', () => {
  const items = [mcq('a'), mcq('b')]
  expect(idsOf(insertItem(items, essay('c'), 1))).toEqual(['a', 'c', 'b'])
  expect(insertItem(items, mcq('a'), 2)).toBe(items)
})

test('đề đủ số câu tối đa thì không nhận thêm', () => {
  const full = Array.from({ length: EXAM_MAX_QUESTIONS }, (_, index) => mcq(String(index)))
  expect(addItem(full, mcq('du'))).toBe(full)
})

test('đổi thứ tự và bỏ câu', () => {
  const items = [mcq('a'), mcq('b'), mcq('c')]
  expect(idsOf(reorderItems(items, ['c', 'a', 'b']))).toEqual(['c', 'a', 'b'])
  expect(idsOf(removeItem(items, 'b'))).toEqual(['a', 'c'])
})

test('tên gợi ý theo chủ đề chung, nhiều chủ đề thì là luyện tập tổng hợp', () => {
  expect(suggestedTitle([mcq('a'), mcq('b')])).toBe(
    'Luyện tập: Hệ hai phương trình bậc nhất hai ẩn',
  )
  expect(suggestedTitle([mcq('a'), bankItem('b', { topicId: 'g9.can-thuc' })])).toBe(
    'Luyện tập tổng hợp',
  )
})

test('chỉ gửi được khi đủ câu và đã chọn học sinh; bỏ trống tên thì dùng tên gợi ý', () => {
  const two = { ...EMPTY_DRAFT, studentId: 'hs', items: [mcq('a'), mcq('b')] }
  expect(missingStep(two)).toBe('Thêm ít nhất 1 câu nữa.')
  expect(toComposeRequest(two)).toBeNull()

  const items = [...two.items, essay('c')]
  expect(missingStep({ ...two, studentId: null, items })).toBe('Chọn học sinh làm đề này.')
  const request = toComposeRequest({ ...two, title: '  ', items })
  expect(ComposeExamSchema.parse(request)).toEqual({
    studentId: 'hs',
    title: 'Luyện tập: Hệ hai phương trình bậc nhất hai ẩn',
    questionIds: ['a', 'b', 'c'],
  })
  expect(toComposeRequest({ ...two, title: ' Ôn hè ', items })?.title).toBe('Ôn hè')
})
