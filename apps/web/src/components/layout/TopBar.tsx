import type { Tutor } from '@dvs/shared'
import { Link, useNavigate } from '@tanstack/react-router'
import { cn } from 'cn'
import { PencilLine, Search } from 'lucide-react'
import { AiModeBadge } from '@/components/AiModeBadge'
import { BrandMark } from '@/components/brand/Brand'
import { Button } from '@/components/ui/button'
import { AccountMenu } from './AccountMenu'
import { StudentPicker } from './StudentPicker'
import { ThemeToggle } from './ThemeToggle'

export function TopBar({ tutor, className }: { tutor: Tutor; className?: string }) {
  const navigate = useNavigate()
  return (
    <header className={cn('sticky top-0 z-30 border-b border-rule bg-paper', className)}>
      <div className="mx-auto flex h-16 max-w-[80rem] items-center gap-1 px-3 sm:gap-2 sm:px-6 lg:px-10">
        <Link to="/" aria-label="Đề Vừa Sức, về trang Tổng quan" className="rounded-md lg:hidden">
          <BrandMark />
        </Link>
        <StudentPicker
          title="Tìm học sinh"
          description="Chọn một em để mở hồ sơ."
          onPick={(id) => navigate({ to: '/hoc-sinh/$id', params: { id } })}
          trigger={
            <button
              type="button"
              className="flex h-11 items-center gap-2.5 rounded-md text-sm text-ink-soft hover:text-ink max-sm:ml-auto max-sm:w-11 max-sm:justify-center sm:w-64 sm:min-w-0 sm:border-[1.5px] sm:border-rule sm:bg-sheet sm:px-3 sm:hover:border-rule-strong max-lg:sm:ml-2"
            >
              <Search className="size-[1.125rem]" aria-hidden />
              <span className="truncate max-sm:sr-only">Tìm học sinh</span>
            </button>
          }
        />
        <div className="flex items-center gap-1 sm:ml-auto sm:shrink-0 sm:gap-2">
          <AiModeBadge />
          <ThemeToggle />
          <StudentPicker
            title="Soạn đề nhanh"
            description="Chọn em cần soạn đề."
            onPick={(id) => navigate({ to: '/hoc-sinh/$id/soan-de', params: { id } })}
            trigger={
              <Button className="max-md:size-11 max-md:px-0">
                <PencilLine aria-hidden />
                <span className="max-md:sr-only">Soạn đề nhanh</span>
              </Button>
            }
          />
          <AccountMenu tutor={tutor} />
        </div>
      </div>
    </header>
  )
}
