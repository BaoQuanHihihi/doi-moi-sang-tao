import type { Tutor } from '@dvs/shared'
import { useNavigate } from '@tanstack/react-router'
import { LogOut, Settings } from 'lucide-react'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useSignOut } from '@/features/auth/useAuthActions'
import { messageOf } from '@/lib/errors'
import { initialOf } from '@/lib/format'

export function AccountMenu({ tutor }: { tutor: Tutor }) {
  const navigate = useNavigate()
  const signOut = useSignOut()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Tài khoản: ${tutor.name}`}
        className="grid size-11 place-items-center rounded-full"
      >
        <span className="grid size-9 place-items-center rounded-full bg-ink text-sm font-bold text-paper">
          {initialOf(tutor.name.replace(/\s*\(.*\)$/, ''))}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-w-72">
        <DropdownMenuLabel>
          <span className="block truncate font-semibold">{tutor.name}</span>
          <span className="block truncate text-sm text-ink-soft">{tutor.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate({ to: '/cai-dat' })}>
          <Settings aria-hidden />
          Cài đặt
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={signOut.isPending}
          onSelect={() =>
            signOut.mutate(undefined, { onError: (error) => toast.error(messageOf(error)) })
          }
        >
          <LogOut aria-hidden />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
