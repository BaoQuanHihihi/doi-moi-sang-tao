import { Link, useLocation } from '@tanstack/react-router'
import { type MouseEvent, useEffect, useRef } from 'react'

const TABS = [
  { to: '/hoc-sinh/$id', label: 'Tổng quan' },
  { to: '/hoc-sinh/$id/soan-de', label: 'Soạn đề' },
  { to: '/hoc-sinh/$id/lich-su', label: 'Lịch sử đề' },
  { to: '/hoc-sinh/$id/ban-do', label: 'Bản đồ lỗ hổng' },
  { to: '/hoc-sinh/$id/bao-cao', label: 'Báo cáo phụ huynh' },
] as const

/**
 * Bấm lại tab đang mở thì đứng yên: đi tiếp sẽ bỏ `?skills=` và xóa yêu cầu soạn đề đang điền dở.
 * Bấm kèm phím để mở cửa sổ mới vẫn chạy như thường.
 */
function stayOnActiveTab(event: MouseEvent<HTMLAnchorElement>) {
  const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
  const isActive = event.currentTarget.getAttribute('aria-current') === 'page'
  if (isActive && !opensElsewhere) event.preventDefault()
}

/** Tab giấy dán mép trang: tab đang mở liền với trang bên dưới. Điện thoại vuốt ngang. */
export function StudentTabs({ studentId }: { studentId: string }) {
  const listRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  // biome-ignore lint/correctness/useExhaustiveDependencies: đổi trang thì kéo tab đang mở vào tầm nhìn
  useEffect(() => {
    const list = listRef.current
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!list || !active) return
    list.scrollLeft = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2
  }, [pathname])
  return (
    <nav aria-label="Các phần của hồ sơ" className="relative mb-7 -mx-4 sm:mx-0">
      <div className="absolute inset-x-0 bottom-0 h-px bg-rule-strong" aria-hidden />
      <div
        ref={listRef}
        className="relative flex [scrollbar-width:none] gap-1 overflow-x-auto px-4 pt-1 sm:px-1"
      >
        {TABS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            params={{ id: studentId }}
            activeOptions={{ exact: true, includeSearch: false }}
            resetScroll={false}
            onClick={stayOnActiveTab}
            className="flex h-11 shrink-0 items-center rounded-t-md border border-b-0 px-4 text-sm outline-offset-[-3px]"
            inactiveProps={{
              className: 'border-transparent font-medium text-ink-soft hover:text-ink',
            }}
            activeProps={{ className: 'border-rule-strong bg-paper font-bold text-ink' }}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
