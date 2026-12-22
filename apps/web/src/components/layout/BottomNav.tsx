import { Link } from '@tanstack/react-router'
import { NAV_ITEMS } from './nav'

/** Thanh điều hướng dưới cùng của điện thoại, 4 mục. */
export function BottomNav() {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="on-cover fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {NAV_ITEMS.map(({ to, shortLabel, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: to === '/' }}
          className="mx-1 mb-1.5 flex h-14 flex-col items-center justify-center gap-0.5 rounded-b-md text-xs font-medium"
          inactiveProps={{ className: 'text-cover-ink-soft' }}
          activeProps={{ className: 'bg-paper font-bold text-ink [--focus:var(--pen-blue)]' }}
        >
          <Icon className="size-5" aria-hidden />
          {shortLabel}
        </Link>
      ))}
    </nav>
  )
}
