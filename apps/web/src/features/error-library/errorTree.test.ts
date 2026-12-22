import type { Curriculum, ErrorList } from '@dvs/shared'
import { expect, test } from 'vitest'
import { buildErrorTree, countErrors, errorsOf, filterErrorTree } from './errorTree'

const skill = (id: string, topicId: string, title: string) => ({
  id,
  topicId,
  title,
  description: 'Mô tả',
  examplePattern: 'Mẫu',
})
const GRADES: Curriculum['grades'] = [
  {
    grade: 6,
    topics: [
      {
        id: 'g6.phan-so',
        grade: 6,
        order: 1,
        title: 'Phân số',
        skills: [
          skill('g6.phan-so.cong', 'g6.phan-so', 'Cộng phân số'),
          skill('g6.phan-so.nhan', 'g6.phan-so', 'Nhân phân số'),
        ],
      },
    ],
  },
  {
    grade: 9,
    topics: [
      {
        id: 'g9.can-thuc',
        grade: 9,
        order: 1,
        title: 'Căn thức',
        skills: [skill('g9.can-thuc.rut-gon', 'g9.can-thuc', 'Rút gọn biểu thức')],
      },
    ],
  },
]
const LIST: ErrorList = {
  common: [
    {
      id: 'g6.phan-so.err.cong-mau',
      skillId: 'g6.phan-so.cong',
      label: 'Cộng cả tử lẫn mẫu',
      wrongExample: '$\\frac12+\\frac13=\\frac25$',
      tip: 'Quy đồng trước đã.',
    },
    {
      id: 'g9.can-thuc.err.tach-can',
      skillId: 'g9.can-thuc.rut-gon',
      label: 'Tách căn của tổng',
      wrongExample: '$\\sqrt{a+b}=\\sqrt a+\\sqrt b$',
      tip: 'Thử với số cụ thể.',
    },
  ],
  custom: [{ id: 'rieng', skillId: 'g6.phan-so.cong', label: 'Quên rút gọn', createdAt: 1 }],
}
const tree = buildErrorTree(GRADES, LIST)

test('lỗi riêng đứng trước lỗi chuẩn; kỹ năng chưa có lỗi vẫn hiện để thêm lỗi', () => {
  expect(tree[0]?.skills.map(({ errors }) => errors.map(({ id }) => id))).toEqual([
    ['rieng', 'g6.phan-so.err.cong-mau'],
    [],
  ])
  expect(tree[0]?.skills[0]?.errors[0]?.isCustom).toBe(true)
  expect(countErrors(tree)).toBe(3)
})

test('lọc theo lớp', () => {
  expect(filterErrorTree(tree, { query: '', grade: 9 }).map(({ id }) => id)).toEqual([
    'g9.can-thuc',
  ])
})

test('tìm không dấu trong lỗi, cách nhắc và tên kỹ năng; nhánh không khớp bị bỏ', () => {
  const find = (query: string) =>
    filterErrorTree(tree, { query, grade: null })
      .flatMap(errorsOf)
      .map(({ id }) => id)
  expect(find('quy dong')).toEqual(['g6.phan-so.err.cong-mau'])
  expect(find('RÚT GỌN')).toEqual(['rieng', 'g9.can-thuc.err.tach-can'])
  expect(find('cộng phân số mẫu')).toEqual(['g6.phan-so.err.cong-mau'])
  expect(find('không có')).toEqual([])
})
