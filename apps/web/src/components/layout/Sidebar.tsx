import type { Tutor } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { NAV_ITEMS, SETTINGS_ITEM } from './nav'

/** Mục đang mở là tab giấy nối liền với trang nội dung, như nhãn phân trang của vở. */
function SidebarLink({ item }: { item: (typeof NAV_ITEMS)[number] }) {
  const { icon: Icon } = item
  return (
    <Link
      to={item.to}
      activeOptions={{ exact: item.to === '/' }}
      className="flex h-12 items-center gap-3 rounded-l-md pr-4 pl-4 text-[0.9375rem] font-medium transition-colors"
      inactiveProps={{
        className:
          'mr-3 rounded-r-md text-cover-ink-soft hover:bg-cover-raised hover:text-cover-ink',
      }}
      activeProps={{
        className: 'bg-paper font-bold text-ink [--focus:var(--pen-blue)] dark:[&_svg]:text-marker',
      }}
    >
      <Icon className="size-5 shrink-0" aria-hidden />
      {item.label}
    </Link>
  )
}

/** Thanh bên = bìa vở, có nhãn vở ghi tên gia sư. */
export function Sidebar({ tutor }: { tutor: Tutor }) {
  return (
    <aside className="on-cover hidden w-62 shrink-0 lg:block print:hidden">
      <div className="sticky top-0 flex h-dvh flex-col overflow-y-auto py-5 pl-3">
        <Link to="/" className="notebook-label mr-3 mb-7 block px-5 pt-4 pb-4.5">
          <span className="block text-lg font-bold">Đề Vừa Sức</span>
          <span className="mt-1.5 block border-b border-dotted border-ink-soft pb-0.5 text-xs text-ink-soft">
            Sổ của <span className="font-semibold text-ink">{tutor.name}</span>
          </span>
          {/* Tên đọc được vẫn chứa đủ chữ đang hiện trên nhãn vở. */}
          <span className="sr-only">, về trang Tổng quan</span>
        </Link>
        <nav aria-label="Điều hướng chính" className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <SidebarLink key={item.to} item={item} />
          ))}
          <div className="mt-auto">
            <SidebarLink item={SETTINGS_ITEM} />
          </div>
        </nav>
      </div>
    </aside>
  )
}
