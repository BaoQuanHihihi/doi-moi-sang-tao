import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { ErrorState } from '@/components/feedback/ErrorState'
import { RowListSkeleton } from '@/components/feedback/skeletons'
import { StudentAvatar } from '@/components/StudentAvatar'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { searchText } from '@/lib/format'
import { studentsQuery } from '@/lib/queries'

interface StudentPickerProps {
  trigger: ReactNode
  title: string
  description: string
  onPick: (studentId: string) => void
}

/** Gõ "minh an" hay "Minh Ân" đều tìm được: so sánh sau khi bỏ dấu. */
const matches = (value: string, search: string) =>
  searchText(value).includes(searchText(search)) ? 1 : 0

function StudentOptions({
  onPick,
  onClose,
}: {
  onPick: (id: string) => void
  onClose: () => void
}) {
  const { data, error, isPending, isFetching, refetch } = useQuery(studentsQuery)
  if (isPending) return <RowListSkeleton label="Đang tải danh sách học sinh" />
  if (!data) {
    return (
      <ErrorState
        error={error}
        title="Chưa tải được danh sách học sinh"
        onRetry={() => refetch()}
        retrying={isFetching}
      />
    )
  }
  if (data.length === 0) {
    return (
      <div className="px-6 py-8 text-center">
        <p className="font-semibold">Bạn chưa có học sinh nào</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/hoc-sinh" onClick={onClose}>
            Tới trang Học sinh
          </Link>
        </Button>
      </div>
    )
  }
  return (
    <Command filter={matches} label="Tìm học sinh">
      <CommandInput placeholder="Gõ tên học sinh" />
      <CommandList>
        <CommandEmpty>Không có em nào tên như vậy.</CommandEmpty>
        {data.map((student) => (
          <CommandItem
            key={student.id}
            value={`${student.name} lớp ${student.grade} ${student.id}`}
            onSelect={() => onPick(student.id)}
          >
            <StudentAvatar name={student.name} color={student.avatarColor} className="size-9" />
            <span className="min-w-0 flex-1 truncate font-medium">{student.name}</span>
            <span className="text-sm text-ink-soft">Lớp {student.grade}</span>
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  )
}

/** Hộp chọn nhanh một học sinh; dùng cho ô tìm và nút "Soạn đề nhanh". */
export function StudentPicker({ trigger, title, description, onPick }: StudentPickerProps) {
  const [open, setOpen] = useState(false)
  const pick = (id: string) => {
    setOpen(false)
    onPick(id)
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="top-[12dvh] translate-y-0 overflow-hidden p-0">
        <div className="pt-5 pr-14 pb-3 pl-5">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </div>
        <div className="border-t border-rule">
          <StudentOptions onPick={pick} onClose={() => setOpen(false)} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
