// @vitest-environment jsdom
import { cleanup, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useGradingKeys } from './useGradingKeys'

afterEach(() => {
  cleanup()
  document.body.replaceChildren()
})

function setup(isEnabled = true) {
  const keys = { onStatus: vi.fn(), onSkipNote: vi.fn(), onMove: vi.fn() }
  renderHook(() => useGradingKeys({ isEnabled, ...keys }))
  return keys
}

test('1 2 3 chấm, N bỏ ghi chú, mũi tên chuyển câu', () => {
  const keys = setup()
  for (const key of ['1', '2', '3', 'n', 'ArrowDown', 'ArrowUp']) {
    fireEvent.keyDown(document.body, { key })
  }
  expect(keys.onStatus.mock.calls.flat()).toEqual(['correct', 'wrong', 'skipped'])
  expect(keys.onSkipNote).toHaveBeenCalledOnce()
  expect(keys.onMove.mock.calls.flat()).toEqual([1, -1])
})

test('đang gõ ghi chú, giữ phím hoặc bấm kèm Ctrl thì không chấm', () => {
  const keys = setup()
  const note = document.body.appendChild(document.createElement('textarea'))
  fireEvent.keyDown(note, { key: '1' })
  fireEvent.keyDown(document.body, { key: '1', repeat: true })
  fireEvent.keyDown(document.body, { key: '1', ctrlKey: true })
  expect(keys.onStatus).not.toHaveBeenCalled()
})

test('đang lưu thì phím tắt không còn tác dụng', () => {
  const keys = setup(false)
  fireEvent.keyDown(document.body, { key: '2' })
  fireEvent.keyDown(document.body, { key: 'ArrowDown' })
  expect(keys.onStatus).not.toHaveBeenCalled()
  expect(keys.onMove).not.toHaveBeenCalled()
})
