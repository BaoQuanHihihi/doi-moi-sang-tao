import type { PhotoGradeItem } from '@dvs/shared'
import { describe, expect, test } from 'vitest'
import { essay, mcq } from '../exam/testing'
import {
  createGradingDraft,
  EMPTY_GRADE,
  gradeOf,
  setStatus,
  toGradingRequest,
  withGrade,
} from './gradingDraft'
import {
  applySuggestions,
  markReviewed,
  needsReview,
  reviewNumbers,
  withoutStaleNote,
} from './photoSuggestions'

const TRAP = 'g9.he-phuong-trinh.err.tru-sai-dau'
const labels = new Map([[TRAP, 'Trừ sai dấu']])
const questions = [mcq('1'), mcq('2'), essay('3')]
const initial = createGradingDraft(questions, null)

const item = (questionId: string, patch: Partial<PhotoGradeItem> = {}): PhotoGradeItem => ({
  questionId,
  status: 'correct',
  confidence: 0.9,
  ...patch,
})
const apply = (
  items: PhotoGradeItem[],
  draft = initial,
  suggestions: Parameters<typeof applySuggestions>[0]['suggestions'] = {},
) => applySuggestions({ questions, initial, draft, suggestions, items, labels })

describe('applySuggestions', () => {
  test('điền đúng sai, phương án, nguyên nhân và bước sai', () => {
    const { draft, filled, kept } = apply([
      item('1', { status: 'wrong', chosenOption: 'A', reason: 'Em khoanh A.' }),
      item('2', { chosenOption: 'B' }),
      item('3', { status: 'wrong', wrongStep: 'Sai khi chuyển vế.', reason: 'Quên đổi dấu.' }),
    ])
    expect(gradeOf(draft, '1')).toEqual({ status: 'wrong', chosen: 'A', errorId: TRAP, note: '' })
    expect(gradeOf(draft, '2')).toMatchObject({ status: 'correct', chosen: 'B' })
    expect(gradeOf(draft, '3')).toMatchObject({ status: 'wrong', note: 'Sai khi chuyển vế.' })
    expect({ filled, kept }).toEqual({ filled: 3, kept: 0 })
  })

  test('phương án em khoanh quyết định đúng sai, kể cả khi AI ghi trạng thái khác', () => {
    const { draft } = apply([item('1', { status: 'correct', chosenOption: 'C' })])
    expect(gradeOf(draft, '1').status).toBe('wrong')
  })

  test('lời AI ở câu đúng hoặc bỏ trống không thành ghi chú của gia sư', () => {
    const { draft, suggestions } = apply([
      item('1', { reason: 'Ảnh mờ.' }),
      item('3', { status: 'skipped', reason: 'Không thấy bài làm.' }),
    ])
    expect(gradeOf(draft, '1').note).toBe('')
    expect(gradeOf(draft, '3')).toMatchObject({ status: 'skipped', note: '' })
    expect(suggestions['3']?.reason).toBe('Không thấy bài làm.')
  })

  test('giữ câu gia sư đã chấm; câu AI không nhắc tới vẫn để trống', () => {
    const mine = setStatus(mcq('1'), EMPTY_GRADE, 'skipped', labels)
    const result = apply([item('1'), item('2')], withGrade(initial, '1', mine))
    expect(gradeOf(result.draft, '1')).toBe(mine)
    expect(result.suggestions['1']).toBeUndefined()
    expect(gradeOf(result.draft, '3').status).toBeNull()
    expect({ filled: result.filled, kept: result.kept }).toEqual({ filled: 1, kept: 1 })
  })

  test('gửi ảnh lần hai: thay đề xuất chưa duyệt, giữ câu đã duyệt', () => {
    const first = apply([item('1'), item('2')])
    const reviewed = markReviewed(first.suggestions, '1')
    const wrong = [item('1', { status: 'skipped' }), item('2', { status: 'skipped' })]
    const second = apply(wrong, first.draft, reviewed)
    expect(gradeOf(second.draft, '1').status).toBe('correct')
    expect(gradeOf(second.draft, '2').status).toBe('skipped')
  })

  test('ghi chú quá dài được cắt vừa giới hạn khi lưu', () => {
    const { draft } = apply([
      item('1'),
      item('2'),
      item('3', { status: 'wrong', wrongStep: 'x'.repeat(300) }),
    ])
    const request = toGradingRequest(questions, { ...draft, fit: 'ok' }, 5, 'photo')
    expect(request?.source).toBe('photo')
    expect(request?.results).toHaveLength(3)
  })
})

test('câu dưới 0,6 cần xem lại cho tới khi gia sư duyệt', () => {
  const { suggestions } = apply([item('1', { confidence: 0.59 }), item('2', { confidence: 0.6 })])
  expect(reviewNumbers(questions, suggestions)).toEqual([1])
  expect(needsReview(suggestions['2'])).toBe(false)
  expect(reviewNumbers(questions, markReviewed(suggestions, '1'))).toEqual([])
})

test('đổi dấu chấm của AI thì bỏ ghi chú AI viết; ghi chú gia sư đã sửa thì giữ', () => {
  const { suggestions } = apply([item('3', { status: 'wrong', wrongStep: 'Sai dấu.' })])
  const suggestion = suggestions['3']
  const flipped = { ...EMPTY_GRADE, status: 'correct' as const, note: 'Sai dấu.' }
  expect(withoutStaleNote(flipped, suggestion).note).toBe('')
  expect(withoutStaleNote({ ...flipped, note: 'Tự gõ' }, suggestion).note).toBe('Tự gõ')
  expect(withoutStaleNote({ ...flipped, status: 'wrong' }, suggestion).note).toBe('Sai dấu.')
})
