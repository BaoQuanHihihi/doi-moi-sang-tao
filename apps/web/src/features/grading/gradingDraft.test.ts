import { type Grading, GradingRequestSchema } from '@dvs/shared'
import { expect, test } from 'vitest'
import { essay, mcq } from '../exam/testing'
import {
  chooseOption,
  clearNote,
  createGradingDraft,
  EMPTY_GRADE,
  gradeOf,
  setStatus,
  toGradingRequest,
  toggleCause,
  ungradedNumbers,
  withGrade,
} from './gradingDraft'

const TRAP = 'g9.he-phuong-trinh.err.tru-sai-dau'
const LABELS = new Map([
  [TRAP, 'Trừ sai dấu'],
  ['a', 'Lỗi A'],
  ['b', 'Lỗi B'],
])
const question = mcq('1')

const grading = (results: Grading['results']): Grading => ({
  examId: 'de-1',
  fit: 'ok',
  durationSec: 60,
  source: 'manual',
  gradedAt: 1,
  results,
})

test('khoanh đáp án thì đúng, khoanh phương án nhiễu thì sai kèm nguyên nhân', () => {
  expect(chooseOption(question, EMPTY_GRADE, 'B', LABELS)).toMatchObject({
    status: 'correct',
    errorId: null,
  })
  expect(chooseOption(question, EMPTY_GRADE, 'A', LABELS)).toMatchObject({
    status: 'wrong',
    errorId: TRAP,
  })
})

test('nguyên nhân mô tả tự do không được gửi như mã lỗi', () => {
  expect(chooseOption(question, EMPTY_GRADE, 'C', LABELS)).toMatchObject({
    status: 'wrong',
    errorId: null,
  })
})

test('bấm Đúng ở câu trắc nghiệm thì khoanh luôn đáp án; bấm Sai thì bỏ phương án đã khoanh', () => {
  const right = setStatus(question, EMPTY_GRADE, 'correct', LABELS)
  expect(right).toMatchObject({ status: 'correct', chosen: 'B' })
  expect(setStatus(question, right, 'wrong', LABELS)).toMatchObject({
    status: 'wrong',
    chosen: null,
  })
  expect(setStatus(essay('2'), EMPTY_GRADE, 'correct', LABELS).chosen).toBeNull()
})

test('bấm lại Sai không làm mất phương án và nguyên nhân đã có', () => {
  const wrong = chooseOption(question, EMPTY_GRADE, 'A', LABELS)
  expect(setStatus(question, wrong, 'wrong', LABELS)).toBe(wrong)
})

test('chạm nguyên nhân thì điền ghi chú, chạm lại thì bỏ; chữ gia sư tự gõ được giữ', () => {
  const cause = { id: TRAP, label: 'Trừ sai dấu' }
  const wrong = setStatus(question, EMPTY_GRADE, 'wrong', LABELS)
  const picked = toggleCause(question, wrong, cause, LABELS)
  expect(picked).toMatchObject({ errorId: TRAP, note: 'Trừ sai dấu' })
  expect(toggleCause(question, picked, cause, LABELS)).toMatchObject({ errorId: null, note: '' })

  const typed = toggleCause(question, { ...wrong, note: 'Vội' }, cause, LABELS)
  expect(typed).toMatchObject({ errorId: TRAP, note: 'Vội' })
  expect(toggleCause(question, typed, cause, LABELS)).toMatchObject({ errorId: null, note: 'Vội' })
})

test('đổi sang nguyên nhân khác thì ghi chú đổi theo', () => {
  const wrong = setStatus(question, EMPTY_GRADE, 'wrong', LABELS)
  const first = toggleCause(question, wrong, { id: 'a', label: 'Lỗi A' }, LABELS)
  expect(toggleCause(question, first, { id: 'b', label: 'Lỗi B' }, LABELS)).toMatchObject({
    errorId: 'b',
    note: 'Lỗi B',
  })
})

test('ghi chú do chạm nguyên nhân điền thì mất khi đổi dấu chấm hoặc đổi phương án', () => {
  const cause = { id: TRAP, label: 'Trừ sai dấu' }
  const picked = toggleCause(
    question,
    setStatus(question, EMPTY_GRADE, 'wrong', LABELS),
    cause,
    LABELS,
  )
  expect(setStatus(question, picked, 'correct', LABELS)).toMatchObject({ note: '', errorId: null })
  expect(setStatus(question, picked, 'skipped', LABELS)).toMatchObject({ note: '', errorId: null })
  expect(chooseOption(question, picked, 'C', LABELS)).toMatchObject({ note: '', errorId: null })

  const typed = { ...picked, note: 'Vội' }
  expect(setStatus(question, typed, 'correct', LABELS).note).toBe('Vội')
  expect(chooseOption(question, typed, 'C', LABELS).note).toBe('Vội')
})

test('nguyên nhân mô tả tự do đã điền cũng được thay khi chọn nguyên nhân khác', () => {
  const wrong = chooseOption(question, EMPTY_GRADE, 'C', LABELS)
  const free = toggleCause(question, wrong, { id: null, label: 'cộng thừa 1' }, LABELS)
  expect(free.note).toBe('cộng thừa 1')
  expect(toggleCause(question, free, { id: 'b', label: 'Lỗi B' }, LABELS).note).toBe('Lỗi B')
  expect(setStatus(question, free, 'correct', LABELS).note).toBe('')
})

test('Không ghi chú: bỏ cả nguyên nhân tự gợi ý và báo máy chủ đừng gắn lại', () => {
  const questions = [question, mcq('2'), mcq('3')]
  const wrong = clearNote(chooseOption(question, EMPTY_GRADE, 'A', LABELS))
  const right = setStatus(question, EMPTY_GRADE, 'correct', LABELS)
  const draft = { fit: 'ok' as const, grades: { 1: wrong, 2: right, 3: right } }
  const request = toGradingRequest(questions, draft, 72)
  expect(GradingRequestSchema.parse(request)).toEqual(request)
  expect(request?.results[0]).toEqual({
    questionId: '1',
    status: 'wrong',
    chosenOption: 'A',
    errorId: null,
  })
  expect(request?.results[1]).toEqual({ questionId: '2', status: 'correct', chosenOption: 'B' })
})

test('R2: thiếu câu hoặc thiếu độ vừa sức thì chưa lưu được', () => {
  const questions = [question, essay('2')]
  const empty = createGradingDraft(questions, null)
  expect(ungradedNumbers(questions, empty)).toEqual([1, 2])
  const done = withGrade(
    withGrade(empty, '1', setStatus(question, EMPTY_GRADE, 'correct', LABELS)),
    '2',
    setStatus(essay('2'), EMPTY_GRADE, 'skipped', LABELS),
  )
  expect(toGradingRequest(questions, done, 10)).toBeNull()
  expect(toGradingRequest(questions, { ...empty, fit: 'ok' }, 10)).toBeNull()
  expect(toGradingRequest(questions, { ...done, fit: 'ok' }, 10)).not.toBeNull()
})

test('chấm lại: điền sẵn kết quả cũ, tính lại đúng sai nếu đáp án của đề đã đổi', () => {
  const old = grading([
    { questionId: '1', status: 'wrong', chosenOption: 'A', errorId: TRAP, note: 'x' },
  ])
  expect(gradeOf(createGradingDraft([question], old), '1')).toEqual({
    status: 'wrong',
    chosen: 'A',
    note: 'x',
    errorId: TRAP,
  })
  const fixed = mcq('1', { answer: 'A' })
  expect(gradeOf(createGradingDraft([fixed], old), '1')).toMatchObject({
    status: 'correct',
    errorId: null,
  })
})
