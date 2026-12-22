import { expect, test } from 'vitest'
import {
  blankDraft,
  draftOf,
  isSameDraft,
  parseDraft,
  willOutdateVerify,
  withChoice,
} from './questionDraft'
import { toQuestionEdit } from './questionList'
import { essay, mcq } from './testing'

test('mở ra rồi lưu ngay thì câu không đổi', () => {
  for (const question of [mcq('1'), essay('2')]) {
    expect(parseDraft(draftOf(question), question)).toEqual({
      ok: true,
      edit: toQuestionEdit(question),
    })
  }
})

test('câu mới còn trống báo lỗi ở từng ô', () => {
  const result = parseDraft(blankDraft('g9.he-phuong-trinh.cong-dai-so'))
  expect(result).toEqual({
    ok: false,
    errors: {
      text: 'Nhập nội dung câu hỏi.',
      solution: 'Nhập lời giải ngắn.',
      answer: 'Chọn phương án đúng.',
      'choices.0': 'Nhập nội dung phương án.',
      'choices.1': 'Nhập nội dung phương án.',
      'choices.2': 'Nhập nội dung phương án.',
      'choices.3': 'Nhập nội dung phương án.',
    },
  })
})

test('câu tự luận không gửi phương án', () => {
  const draft = { ...blankDraft('g9.he-phuong-trinh.the'), type: 'essay' as const }
  const result = parseDraft({ ...draft, text: 'Giải', answer: '2', solution: 'Thế' })
  expect(result).toMatchObject({ ok: true, edit: { type: 'essay', answer: '2' } })
  expect(result.ok && 'choices' in result.edit).toBe(false)
})

test('đổi đáp án sang phương án khác thì bỏ nguyên nhân sai của phương án đó', () => {
  const question = mcq('1')
  const result = parseDraft({ ...draftOf(question), correct: 'A' }, question)
  expect(result).toMatchObject({
    ok: true,
    edit: { answer: 'A', distractors: { C: 'cộng thừa 1', D: null } },
  })
})

test('sửa một phương án sai thì bỏ nguyên nhân cũ của riêng phương án đó', () => {
  const question = mcq('1')
  const result = parseDraft(withChoice(draftOf(question), 2, '30'), question)
  expect(result.ok && result.edit.distractors).toEqual({
    A: 'g9.he-phuong-trinh.err.tru-sai-dau',
    D: null,
  })
})

test('R3: chỉ cảnh báo khi đổi đề bài, phương án hoặc đáp án của câu đã kiểm tra', () => {
  const checked = mcq('1', { verifyStatus: 'match' })
  const draft = draftOf(checked)
  expect(willOutdateVerify(draft, checked)).toBe(false)
  expect(willOutdateVerify({ ...draft, solution: 'Khác', level: 'hard' }, checked)).toBe(false)
  expect(willOutdateVerify({ ...draft, text: 'Khác' }, checked)).toBe(true)
  expect(willOutdateVerify(withChoice(draft, 0, '9'), checked)).toBe(true)
  expect(willOutdateVerify({ ...draft, text: 'Khác' }, mcq('1'))).toBe(false)
})

test('so sánh bản nháp', () => {
  const draft = draftOf(mcq('1'))
  expect(isSameDraft(draft, { ...draft })).toBe(true)
  expect(isSameDraft(draft, withChoice(draft, 0, 'x'))).toBe(false)
})
