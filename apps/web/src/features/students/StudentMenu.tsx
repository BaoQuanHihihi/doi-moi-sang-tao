import type { StudentSummary } from '@dvs/shared'
import { Archive, ArchiveRestore, EllipsisVertical, PencilLine, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { EditStudentDrawer } from './StudentDrawers'
import { useArchiveStudent, useDeleteStudent } from './useStudentActions'

/** Menu Sửa / Lưu trữ / Xóa của một em, dùng ở thẻ danh sách và đầu trang hồ sơ. */
export function StudentMenu({
  student,
  className,
}: {
  student: StudentSummary
  className?: string
}) {
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const archive = useArchiveStudent(student)
  const remove = useDeleteStudent(student)
  const isArchived = student.archivedAt !== null
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            ref={menuRef}
            variant="ghost"
            size="icon"
            className={className}
            aria-label={`Thao tác với ${student.name}`}
          >
            <EllipsisVertical aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => setDialog('edit')}>
            <PencilLine aria-hidden />
            Sửa hồ sơ
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={archive.isPending}
            onSelect={() => void archive.setArchived(!isArchived)}
          >
            {isArchived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
            {isArchived ? 'Bỏ lưu trữ' : 'Lưu trữ'}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-pen-red" onSelect={() => setDialog('delete')}>
            <Trash2 aria-hidden />
            Xóa vĩnh viễn
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <EditStudentDrawer
        student={student}
        open={dialog === 'edit'}
        onOpenChange={(open) => setDialog(open ? 'edit' : null)}
        returnFocusRef={menuRef}
      />
      <ConfirmDialog
        open={dialog === 'delete'}
        onOpenChange={(open) => setDialog(open ? 'delete' : null)}
        returnFocusRef={menuRef}
        first={{
          title: `Xóa ${student.name}?`,
          description: `Hồ sơ, ${student.examCount} đề, kết quả chấm và báo cáo của em sẽ bị xóa. Nếu chỉ tạm nghỉ dạy, hãy dùng Lưu trữ.`,
        }}
        second={{
          title: 'Không lấy lại được sau khi xóa',
          description: `Bạn chắc chắn muốn xóa vĩnh viễn ${student.name}?`,
        }}
        confirmLabel="Xóa vĩnh viễn"
        onConfirm={() => remove.mutateAsync()}
      />
    </>
  )
}
