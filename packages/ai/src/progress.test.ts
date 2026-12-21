import { describe, expect, it } from 'vitest'
import { createArrayItemCounter } from './progress'

describe('createArrayItemCounter', () => {
  it('đếm phần tử đã đóng ngoặc của mảng questions, dù mảnh bị cắt bất kỳ đâu', () => {
    const json = JSON.stringify({
      title: 'Đề {có ngoặc} "lạ" [x]',
      rationale: ['{a}', 'b'],
      questions: [{ text: 'Tính $\\{1\\}$', choices: ['{', '}'] }, { nested: { a: [1, 2] } }, {}],
    })
    for (const size of [1, 3, 7, json.length]) {
      const counter = createArrayItemCounter('questions')
      const seen: number[] = []
      for (let index = 0; index < json.length; index += size) {
        seen.push(counter.push(json.slice(index, index + size)))
      }
      expect(counter.count).toBe(3)
      expect(seen).toEqual([...seen].sort((a, b) => a - b))
    }
  })

  it('không đếm mảng cùng tên nằm sâu bên trong', () => {
    const counter = createArrayItemCounter('questions')
    counter.push('{"meta":{"questions":[{},{}]},"questions":[{}')
    expect(counter.count).toBe(1)
  })
})
