import type { Tutor } from '@dvs/shared'
import { useMatch } from '@tanstack/react-router'
import { cn } from 'cn'
import type { ReactNode } from 'react'
import { BottomNav } from './BottomNav'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

const MAIN_ID = 'noi-dung'

/**
 * Khung của mọi trang cần đăng nhập: bìa vở bên trái, trang giấy bên phải; điện thoại dùng thanh dưới.
 * Màn hình chấm bài chiếm trọn điện thoại nên ẩn thanh trên và thanh dưới. Khi in chỉ còn nội dung.
 */
export function AppShell({ tutor, children }: { tutor: Tutor; children: ReactNode }) {
  const isGrading = useMatch({ from: '/_app/de/$id/cham', shouldThrow: false }) !== undefined
  const chrome = cn('print:hidden', isGrading && 'max-lg:hidden')
  return (
    <div className="flex min-h-dvh print:block">
      <a
        href={`#${MAIN_ID}`}
        className="sr-only z-50 rounded-md bg-ink px-4 py-3 font-semibold text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3 print:hidden"
      >
        Tới nội dung chính
      </a>
      <Sidebar tutor={tutor} />
      <div className="min-w-0 flex-1">
        <TopBar tutor={tutor} className={chrome} />
        <main
          id={MAIN_ID}
          tabIndex={-1}
          className="mx-auto max-w-[80rem] px-4 pt-7 pb-28 outline-none sm:px-6 lg:px-10 lg:pt-9 lg:pb-16 print:max-w-none print:p-0"
        >
          {children}
        </main>
      </div>
      <BottomNav className={chrome} />
    </div>
  )
}
