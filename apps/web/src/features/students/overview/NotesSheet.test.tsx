// @vitest-environment jsdom
import type { StudentSummary } from '@dvs/shared'
import { QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { createQueryClient } from '@/lib/queryClient'
import { NotesSheet } from './NotesSheet'

const STUDENT: StudentSummary = {
  id: 'hs-1',
  name: 'Minh An',
  grade: 6,
  avatarColor: '#D98F5C',
  notes: { level: 'Khá' },
  archivedAt: null,
  createdAt: 1,
  updatedAt: 1,
  examCount: 0,
  lastAccuracy: null,
  needsAttention: false,
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('lưu xong một ghi chú không đóng ô khác đang gõ dở', async () => {
  let respond: (response: Response) => void = () => undefined
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>((resolve) => (respond = resolve))),
  )
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={createQueryClient(() => undefined)}>
      <NotesSheet student={STUDENT} />
    </QueryClientProvider>,
  )
  await user.click(screen.getByRole('button', { name: 'Sửa ghi chú: Mức học hiện tại' }))
  await user.type(screen.getByRole('textbox', { name: 'Mức học hiện tại' }), ' lên')
  await user.click(screen.getByRole('button', { name: 'Lưu' }))
  await user.click(screen.getByRole('button', { name: 'Sửa ghi chú: Lỗi hay mắc' }))
  await user.type(screen.getByRole('textbox', { name: 'Lỗi hay mắc' }), 'Quên đổi dấu')

  respond(Response.json({ student: { ...STUDENT, notes: { level: 'Khá lên' } } }))
  await waitFor(() =>
    expect(screen.queryByRole('textbox', { name: 'Mức học hiện tại' })).toBeNull(),
  )
  const draft = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Lỗi hay mắc' })
  expect(draft.value).toBe('Quên đổi dấu')
  expect(document.activeElement).toBe(draft)
})
