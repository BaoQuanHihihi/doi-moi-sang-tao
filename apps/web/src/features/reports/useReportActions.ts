/** Tạo, sửa, chia sẻ, thu hồi báo cáo phụ huynh (F10), kèm cập nhật cache và thông báo. */
import { type Report, ReportDetailSchema, type ReportPatch } from '@dvs/shared'
import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { client, request } from '@/lib/api'
import { messageOf } from '@/lib/errors'
import { studentReportsQuery, usageQuery } from '@/lib/queries'
import type { Period } from './period'

/** Ghi báo cáo vào danh sách: đã có thì thay tại chỗ, chưa có thì lên đầu. */
function store(queryClient: QueryClient, report: Report) {
  queryClient.setQueryData(studentReportsQuery(report.studentId).queryKey, (reports = []) =>
    reports.some(({ id }) => id === report.id)
      ? reports.map((item) => (item.id === report.id ? report : item))
      : [report, ...reports],
  )
}

/** Lỗi hiện ngay trong biểu mẫu nên không báo bằng toast. */
export function useCreateReport(studentId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (period: Period) =>
      (
        await request(
          client.students[':id'].reports.$post({ param: { id: studentId }, json: period }),
          ReportDetailSchema,
        )
      ).report,
    onSuccess: (report) => {
      store(queryClient, report)
      toast.success('Đã tạo báo cáo')
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: usageQuery.queryKey }),
  })
}

export function usePatchReport(reportId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    // Các lần ghi nối nhau, để phản hồi về sau cùng luôn là bản mới nhất.
    scope: { id: `bao-cao-${reportId}` },
    mutationFn: async (patch: ReportPatch) =>
      (
        await request(
          client.reports[':id'].$patch({ param: { id: reportId }, json: patch }),
          ReportDetailSchema,
        )
      ).report,
    onSuccess: (report) => store(queryClient, report),
    onError: (error) => toast.error(messageOf(error)),
  })
}
