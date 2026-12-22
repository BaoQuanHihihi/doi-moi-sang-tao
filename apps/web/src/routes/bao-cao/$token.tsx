import { PublicReportDetailSchema } from '@dvs/shared'
import { createFileRoute } from '@tanstack/react-router'
import { titleOf } from '@/features/public-report/describe'
import {
  PublicReportError,
  PublicReportPending,
} from '@/features/public-report/PublicReportFallbacks'
import { PublicReportPage } from '@/features/public-report/PublicReportPage'
import { client, request } from '@/lib/api'

/**
 * Trang công khai cho phụ huynh: không cần đăng nhập, không nằm trong khung ứng dụng. Tải trong loader và
 * không giữ cache, để liên kết vừa thu hồi thì mở lại là không xem được nữa.
 */
export const Route = createFileRoute('/bao-cao/$token')({
  loader: async ({ params }) =>
    (
      await request(
        client.public.reports[':token'].$get({ param: { token: params.token } }),
        PublicReportDetailSchema,
      )
    ).report,
  gcTime: 0,
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? titleOf(loaderData) : 'Phiếu liên lạc | Đề Vừa Sức' },
      { name: 'robots', content: 'noindex, nofollow' },
      // Mã bí mật nằm trong địa chỉ, không để lộ sang trang khác.
      { name: 'referrer', content: 'no-referrer' },
    ],
  }),
  pendingMs: 0,
  pendingComponent: PublicReportPending,
  errorComponent: PublicReportError,
  component: PublicReportRoute,
})

function PublicReportRoute() {
  return <PublicReportPage report={Route.useLoaderData()} />
}
