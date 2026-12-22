import type { StudentSummary } from '@dvs/shared'
import { useNavigate } from '@tanstack/react-router'
import type { RefObject } from 'react'
import { toast } from 'sonner'
import { Drawer } from '@/components/ui/drawer'
import { StudentForm } from './StudentForm'
import { useCreateStudent, useUpdateStudent } from './useStudentActions'

interface DrawerControl {
  open: boolean
  onOpenChange: (open: boolean) => void
  returnFocusRef: RefObject<HTMLElement | null>
}

/** Ngăn kéo "Thêm học sinh"; thêm xong mở luôn hồ sơ của em. */
export function CreateStudentDrawer(control: DrawerControl) {
  const create = useCreateStudent()
  const navigate = useNavigate()
  return (
    <Drawer {...control} title="Thêm học sinh">
      <StudentForm
        submitLabel="Thêm học sinh"
        pending={create.isPending}
        onSubmit={(input) =>
          create.mutate(input, {
            onSuccess: (student) => {
              toast.success(`Đã thêm ${student.name}`)
              void navigate({ to: '/hoc-sinh/$id', params: { id: student.id } })
            },
          })
        }
      />
    </Drawer>
  )
}

export function EditStudentDrawer({
  student,
  ...control
}: DrawerControl & { student: StudentSummary }) {
  const update = useUpdateStudent(student.id)
  return (
    <Drawer {...control} title="Sửa hồ sơ">
      <StudentForm
        initial={{ name: student.name, grade: student.grade, notes: student.notes }}
        submitLabel="Lưu thay đổi"
        pending={update.isPending}
        onSubmit={(input) =>
          update.mutate(input, {
            onSuccess: () => {
              toast.success('Đã lưu thay đổi')
              control.onOpenChange(false)
            },
          })
        }
      />
    </Drawer>
  )
}
