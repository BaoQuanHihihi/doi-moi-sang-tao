/** Thêm, xóa lỗi riêng (F12), kèm cập nhật cache và thông báo. */
import { CustomErrorDetailSchema, type CustomErrorInput, OkSchema } from '@dvs/shared'
import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { client, request } from '@/lib/api'
import { messageOf } from '@/lib/errors'
import { refreshRecords } from '@/lib/queries'

const showError = (error: Error) => toast.error(messageOf(error))

/** Kho lỗi, và các chip gợi ý ở màn hình chấm lấy từ kho này. */
const refreshErrors = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: ['errors'] })

export function useAddError() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (json: CustomErrorInput) =>
      (await request(client.errors.$post({ json }), CustomErrorDetailSchema)).customError,
    onSuccess: async () => {
      // Chờ danh sách mới để lỗi vừa thêm có mặt khi ngăn kéo đóng lại.
      await refreshErrors(queryClient)
      toast.success('Đã thêm lỗi riêng')
    },
    onError: showError,
  })
}

export function useDeleteError() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => request(client.errors[':id'].$delete({ param: { id } }), OkSchema),
    onSuccess: async () => {
      await refreshErrors(queryClient)
      // Máy chủ gỡ lỗi này khỏi các bài đã chấm.
      void refreshRecords(queryClient)
      toast.success('Đã xóa lỗi riêng')
    },
    onError: showError,
  })
}
