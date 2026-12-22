import { expect, test } from 'vitest'
import { mcq } from '../exam/testing'
import { causesFor, type ErrorEntry } from './causes'
import { chooseOption, EMPTY_GRADE } from './gradingDraft'

const SKILL = 'g9.he-phuong-trinh.cong-dai-so'
const TRAP = 'g9.he-phuong-trinh.err.tru-sai-dau'
const ERRORS: ErrorEntry[] = [
  { id: 'loi-rieng', skillId: SKILL, label: 'Chép sai đề' },
  { id: TRAP, skillId: SKILL, label: 'Trừ sai dấu' },
  { id: 'khac', skillId: 'g9.he-phuong-trinh.the', label: 'Thế nhầm' },
]
const question = mcq('1')
const labels = (chosen: 'A' | 'C' | 'D') =>
  causesFor(question, chooseOption(question, EMPTY_GRADE, chosen, new Map()), ERRORS).map(
    (c) => c.label,
  )

test('nguyên nhân của phương án em khoanh đứng đầu, không lặp lại', () => {
  expect(labels('A')).toEqual(['Trừ sai dấu', 'Chép sai đề'])
})

test('mô tả tự do của AI cũng thành một gợi ý', () => {
  expect(labels('C')).toEqual(['cộng thừa 1', 'Chép sai đề', 'Trừ sai dấu'])
})

test('phương án không rõ nguyên nhân thì chỉ có lỗi hay gặp của kỹ năng', () => {
  expect(labels('D')).toEqual(['Chép sai đề', 'Trừ sai dấu'])
})

test('lỗi đang chọn thuộc kỹ năng khác vẫn hiện để bỏ chọn được', () => {
  const grade = { ...EMPTY_GRADE, status: 'wrong' as const, errorId: 'khac' }
  expect(causesFor(question, grade, ERRORS)[0]).toEqual({ id: 'khac', label: 'Thế nhầm' })
})
