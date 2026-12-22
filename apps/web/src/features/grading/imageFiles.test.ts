import { expect, test } from 'vitest'
import { fitWithin, ImageError, prepareImage } from './imageFiles'

test('thu nhỏ theo cạnh dài, giữ tỉ lệ; ảnh nhỏ giữ nguyên', () => {
  expect(fitWithin({ width: 4000, height: 3000 }, 2400)).toEqual({ width: 2400, height: 1800 })
  expect(fitWithin({ width: 3000, height: 6000 }, 2400)).toEqual({ width: 1200, height: 2400 })
  expect(fitWithin({ width: 800, height: 600 }, 2400)).toEqual({ width: 800, height: 600 })
})

test('file không phải ảnh hỗ trợ thì báo lỗi rõ ràng', async () => {
  const pdf = new File(['%PDF'], 'bai.pdf', { type: 'application/pdf' })
  await expect(prepareImage(pdf)).rejects.toThrow(ImageError)
})
