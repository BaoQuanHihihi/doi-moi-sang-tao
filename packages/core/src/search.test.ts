import { expect, test } from 'vitest'
import { foldText, searchItems } from './search'

const find = (items: string[], query: string) => searchItems(items, query, (item) => item)

test('bỏ dấu, chữ hoa và khoảng trắng thừa; giữ nguyên ký hiệu toán', () => {
  expect(foldText('  Đổi   DẤU $x^2$ ')).toBe('doi dau $x^2$')
})

test('ô tìm trống thì giữ nguyên danh sách', () => {
  expect(find(['a', 'b'], '  ')).toEqual(['a', 'b'])
})

test('có mục chứa nguyên cụm thì bỏ các mục chỉ chứa từ rời', () => {
  const items = ['Lập tỉ lệ thức', 'Biểu thức số hữu tỉ, mẫu số lẻ', 'Thực hiện phép tính trước']
  expect(find(items, 'ti le thuc')).toEqual(['Lập tỉ lệ thức'])
})

test('không có nguyên cụm thì mục phải chứa đủ các từ, theo thứ tự bất kỳ', () => {
  expect(find(['Cộng cả tử lẫn mẫu', 'Cộng phân số'], 'mẫu cộng')).toEqual(['Cộng cả tử lẫn mẫu'])
})

test('khớp từ đầu một từ, đang gõ dở vẫn ra; không khớp giữa chữ', () => {
  expect(find(['Phương trình'], 'phuong tr')).toEqual(['Phương trình'])
  expect(find(['Đồ thị'], 'hi')).toEqual([])
})

test('ký hiệu trong công thức là chữ thường, không phải biểu thức chính quy', () => {
  const items = ['Tính $2\\sqrt{3}$', 'Rút gọn $(a+b)^2$', 'Giải $2x+1=0$']
  expect(find(items, '\\sqrt')).toEqual([items[0]])
  expect(find(items, '(a+b)^2')).toEqual([items[1]])
  expect(find(items, 'x+1')).toEqual([items[2]])
})
