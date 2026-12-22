// @vitest-environment jsdom
import type { Report } from '@dvs/shared'
import { QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { toast } from 'sonner'
import { afterEach, expect, test, vi } from 'vitest'
import { createQueryClient } from '@/lib/queryClient'
import { ReportEditor } from './ReportEditor'
import { draftOf } from './reportDraft'
import { report } from './testing'

function Harness({ saved }: { saved: Report }) {
  const [draft, setDraft] = useState(draftOf(saved))
  return (
    <ReportEditor
      report={saved}
      draft={draft}
      onDraftChange={setDraft}
      onDiscard={() => setDraft(draftOf(saved))}
    />
  )
}

/** Dựng trình sửa báo cáo với máy chủ giả; `sent` là thân các yêu cầu PATCH đã gửi. */
function setup(saved: Report = report()) {
  const sent: unknown[] = []
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    sent.push(JSON.parse(String(init.body)))
    return Response.json({ report: saved })
  })
  const user = userEvent.setup()
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  render(
    <QueryClientProvider client={createQueryClient(() => undefined)}>
      <Harness saved={saved} />
    </QueryClientProvider>,
  )
  return { sent, user, writeText }
}

const messageBox = () => screen.getByLabelText<HTMLTextAreaElement>('Nội dung tin nhắn')

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('tạo liên kết thì gửi kèm phần đang sửa, để phụ huynh thấy đúng bản gia sư đang xem', async () => {
  const { sent, user } = setup()
  await user.type(messageBox(), '!')
  await user.click(screen.getByRole('switch', { name: 'Hiện kế hoạch tuần tới' }))
  await user.click(screen.getByRole('button', { name: 'Tạo liên kết chia sẻ' }))
  await waitFor(() => expect(sent).toEqual([{ message: 'Chào anh chị!', plan: null, share: true }]))
})

test('sao chép tin đã sửa thì lưu luôn bản vừa chép', async () => {
  const { sent, user, writeText } = setup()
  await user.type(messageBox(), ' ạ')
  await user.click(screen.getByRole('button', { name: 'Sao chép tin nhắn' }))
  expect(writeText).toHaveBeenCalledWith('Chào anh chị ạ')
  await waitFor(() => expect(sent).toEqual([{ message: 'Chào anh chị ạ' }]))
})

test('trình duyệt chặn sao chép: báo lỗi, chọn sẵn chữ, không lưu', async () => {
  const { sent, user, writeText } = setup()
  writeText.mockRejectedValue(new Error('NotAllowedError'))
  const onError = vi.spyOn(toast, 'error')
  await user.type(messageBox(), '!')
  await user.click(screen.getByRole('button', { name: 'Sao chép tin nhắn' }))
  await waitFor(() => expect(onError).toHaveBeenCalledOnce())
  expect(messageBox().selectionEnd).toBe('Chào anh chị!'.length)
  expect(messageBox().selectionStart).toBe(0)
  expect(sent).toEqual([])
})

test('tin nhắn trống thì không sao chép, không chia sẻ được', async () => {
  const { user } = setup()
  await user.clear(messageBox())
  const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
  expect(button('Sao chép tin nhắn').disabled).toBe(true)
  expect(button('Tạo liên kết chia sẻ').disabled).toBe(true)
  expect(button('Lưu thay đổi').disabled).toBe(true)
})

test('bỏ thay đổi xong, focus về nút sao chép chứ không rơi về đầu trang', async () => {
  const { user } = setup()
  await user.type(messageBox(), '!')
  await user.click(screen.getByRole('button', { name: 'Bỏ thay đổi' }))
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Sao chép tin nhắn' }))
})

test('tắt kế hoạch thì báo trước là lưu sẽ xóa', async () => {
  const { user } = setup()
  await user.click(screen.getByRole('switch', { name: 'Hiện kế hoạch tuần tới' }))
  expect(screen.getByText(/kế hoạch bị xóa khỏi báo cáo này/)).toBeTruthy()
})
