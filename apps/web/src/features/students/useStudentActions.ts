/** Tạo, sửa, lưu trữ, xóa học sinh (F02), kèm cập nhật cache và thông báo. */
import {
  OkSchema,
  StudentDetailSchema,
  type StudentInput,
  type StudentPatch,
  type StudentSummary,
} from '@dvs/shared'
import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { client, request } from '@/lib/api'
import { messageOf } from '@/lib/errors'
import { refreshRecords, studentKey, studentQuery } from '@/lib/queries'

type StudentRef = Pick<StudentSummary, 'id' | 'name'>

const archiveToastId = (id: string) => `luu-tru-${id}`

const showError = (error: Error) => toast.error(messageOf(error))

/** Ghi hồ sơ mới vào cache ngay, rồi làm mới các danh sách ở nền. */
function store(queryClient: QueryClient, student: StudentSummary) {
  queryClient.setQueryData(studentQuery(student.id).queryKey, student)
  void refreshRecords(queryClient)
}

export function useCreateStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: StudentInput) =>
      (await request(client.students.$post({ json: input }), StudentDetailSchema)).student,
    onSuccess: (student) => store(queryClient, student),
    onError: showError,
  })
}

export function useUpdateStudent(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (patch: StudentPatch) =>
      (
        await request(
          client.students[':id'].$patch({ param: { id }, json: patch }),
          StudentDetailSchema,
        )
      ).student,
    onSuccess: (student) => store(queryClient, student),
    onError: showError,
  })
}

/** Lưu trữ hoặc bỏ lưu trữ; hoàn tác ngay trên thông báo. */
export function useArchiveStudent({ id, name }: StudentRef) {
  const update = useUpdateStudent(id)
  const setArchived = async (archived: boolean): Promise<void> => {
    // Chờ bằng promise: lưu trữ xong thẻ biến mất, mà callback của `mutate` không chạy khi thẻ đã gỡ.
    try {
      await update.mutateAsync({ archived })
    } catch {
      return // `useUpdateStudent` đã báo lỗi.
    }
    if (archived) {
      toast.success(`Đã lưu trữ ${name}`, {
        id: archiveToastId(id),
        action: { label: 'Hoàn tác', onClick: () => void setArchived(false) },
      })
    } else {
      toast.success(`Đã đưa ${name} trở lại danh sách`)
    }
  }
  return { setArchived, isPending: update.isPending }
}

/** Xóa vĩnh viễn rồi về danh sách. Rời trang trước khi bỏ cache để trang hồ sơ không kịp tải lại và báo 404. */
export function useDeleteStudent({ id, name }: StudentRef) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: () => request(client.students[':id'].$delete({ param: { id } }), OkSchema),
    onSuccess: async () => {
      await navigate({ to: '/hoc-sinh' })
      queryClient.removeQueries({ queryKey: studentKey(id) })
      void refreshRecords(queryClient)
      // Vừa lưu trữ rồi xóa luôn: không còn gì để hoàn tác.
      toast.dismiss(archiveToastId(id))
      toast.success(`Đã xóa ${name}`)
    },
    onError: showError,
  })
}
