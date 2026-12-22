// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { ConfirmDialog } from './ConfirmDialog'

afterEach(cleanup)

function setup(onConfirm: () => Promise<unknown>) {
  render(
    <ConfirmDialog
      trigger={<button type="button">Xóa học sinh</button>}
      first={{ title: 'Xóa Minh An?', description: 'Xóa kèm 7 đề.' }}
      second={{ title: 'Không lấy lại được', description: 'Bạn chắc chắn chứ?' }}
      confirmLabel="Xóa vĩnh viễn"
      onConfirm={onConfirm}
    />,
  )
  return userEvent.setup()
}

test('chỉ thực hiện sau bước 2, và focus nằm ở Hủy khi sang bước 2', async () => {
  const onConfirm = vi.fn(async () => undefined)
  const user = setup(onConfirm)
  await user.click(screen.getByRole('button', { name: 'Xóa học sinh' }))
  expect(screen.queryByRole('button', { name: 'Xóa vĩnh viễn' })).toBeNull()

  await user.click(screen.getByRole('button', { name: 'Tiếp tục' }))
  expect(document.activeElement?.textContent).toBe('Hủy')
  expect(onConfirm).not.toHaveBeenCalled()

  await user.click(screen.getByRole('button', { name: 'Xóa vĩnh viễn' }))
  expect(onConfirm).toHaveBeenCalledOnce()
  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
})

test('thất bại thì giữ hộp thoại để thử lại; mở lại luôn bắt đầu từ bước 1', async () => {
  const user = setup(() => Promise.reject(new Error('mất mạng')))
  await user.click(screen.getByRole('button', { name: 'Xóa học sinh' }))
  await user.click(screen.getByRole('button', { name: 'Tiếp tục' }))
  await user.click(screen.getByRole('button', { name: 'Xóa vĩnh viễn' }))
  expect(await screen.findByText('Không lấy lại được')).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Hủy' }))
  await user.click(screen.getByRole('button', { name: 'Xóa học sinh' }))
  expect(screen.getByText('Xóa Minh An?')).toBeTruthy()
})

test('mở từ nơi khác qua `open`: hủy thì báo lại cho nơi gọi', async () => {
  const onOpenChange = vi.fn()
  render(
    <ConfirmDialog
      open
      onOpenChange={onOpenChange}
      first={{ title: 'Xóa Minh An?', description: 'Xóa kèm 7 đề.' }}
      second={{ title: 'Không lấy lại được', description: 'Bạn chắc chắn chứ?' }}
      confirmLabel="Xóa vĩnh viễn"
      onConfirm={() => undefined}
    />,
  )
  await userEvent.setup().click(screen.getByRole('button', { name: 'Hủy' }))
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
})
