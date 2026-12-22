import { getTopicsByGrade } from '@dvs/curriculum'
import { QuestionEditSchema } from '@dvs/shared'
import { expect, test } from 'vitest'
import {
  examSections,
  isGeometry,
  outdatedNumbers,
  reorder,
  topicIdOf,
  toQuestionEdit,
  withoutQuestion,
  withQuestion,
} from './questionList'
import { essay, examDetail, mcq } from './testing'

const ids = (questions: readonly { id?: string | undefined }[]) => questions.map((q) => q.id)

test('chia hai phần khi trắc nghiệm và tự luận đứng thành hai khối', () => {
  const sections = examSections([mcq('1'), mcq('2'), essay('3')])
  expect(sections.map(({ type, questions }) => [type, ids(questions)])).toEqual([
    ['mcq', ['1', '2']],
    ['essay', ['3']],
  ])
})

test('không chia phần khi hai loại câu xen kẽ', () => {
  const sections = examSections([mcq('1'), essay('2'), mcq('3')])
  expect(sections).toHaveLength(1)
  expect(sections[0]?.type).toBeNull()
})

test('câu giữ nguyên gửi lên đúng schema và không kèm hình', () => {
  const edit = toQuestionEdit(mcq('1', { figureSvg: '<svg></svg>', verifyStatus: 'match' }))
  expect(QuestionEditSchema.parse(edit)).toEqual(edit)
  expect(edit).not.toHaveProperty('figureSvg')
})

test('lưu câu đã có thì thay tại chỗ', () => {
  const questions = [mcq('1'), mcq('2'), essay('3')]
  const next = withQuestion(questions, { ...toQuestionEdit(mcq('2')), text: 'Đề mới' })
  expect(ids(next)).toEqual(['1', '2', '3'])
  expect(next[1]?.text).toBe('Đề mới')
})

test('câu mới đứng cuối nhóm cùng loại', () => {
  const { id: _, ...added } = toQuestionEdit(mcq('x'))
  expect(ids(withQuestion([mcq('1'), essay('2')], added))).toEqual(['1', undefined, '2'])
  expect(ids(withQuestion([essay('1'), essay('2')], added))).toEqual([undefined, '1', '2'])
})

test('xóa và đổi thứ tự câu', () => {
  const questions = [mcq('1'), mcq('2'), mcq('3')]
  expect(ids(withoutQuestion(questions, '2'))).toEqual(['1', '3'])
  const moved = reorder(questions, ['3', '1', '2'])
  expect(moved.map(({ id, position }) => [id, position])).toEqual([
    ['3', 0],
    ['1', 1],
    ['2', 2],
  ])
})

test('nhận ra chủ đề hình học', () => {
  expect(topicIdOf('g7.tam-giac-can.tinh-goc')).toBe('g7.tam-giac-can')
  expect(isGeometry('g7.tam-giac-can.tinh-goc')).toBe(true)
  expect(isGeometry('g9.he-phuong-trinh.the')).toBe(false)
})

test('mọi kỹ năng trong chương trình có mã chủ đề là phần đầu của mã kỹ năng', () => {
  const topics = ([6, 7, 8, 9] as const).flatMap((grade) => getTopicsByGrade(grade))
  for (const topic of topics) {
    for (const skill of topic.skills) expect(topicIdOf(skill.id)).toBe(topic.id)
  }
})

test('tìm câu trắc nghiệm có đáp án đổi sau khi chấm', () => {
  const grading = {
    examId: 'de-1',
    fit: 'ok' as const,
    durationSec: 1,
    source: 'manual' as const,
    gradedAt: 1,
    results: [
      { questionId: '1', status: 'wrong' as const, chosenOption: 'A' as const },
      { questionId: '2', status: 'correct' as const, chosenOption: 'B' as const },
      { questionId: '3', status: 'wrong' as const },
    ],
  }
  const before = examDetail([mcq('1'), mcq('2'), essay('3')], { grading })
  expect(outdatedNumbers(before)).toEqual([])
  const after = examDetail([mcq('1', { answer: 'A' }), mcq('2'), essay('3')], { grading })
  expect(outdatedNumbers(after)).toEqual([1])
  expect(outdatedNumbers({ ...after, grading: null })).toEqual([])
})
