import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'

/** Trang công khai cho phụ huynh: không cần đăng nhập, không nằm trong khung ứng dụng. */
export const Route = createFileRoute('/bao-cao/$token')({
  head: () => ({
    meta: [{ title: 'Báo cáo học tập | Đề Vừa Sức' }, { name: 'robots', content: 'noindex' }],
  }),
  component: () => (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <ComingSoon
        title="Báo cáo học tập"
        description="Phụ huynh sẽ xem lời nhắn của gia sư và tiến bộ của con ở đây."
      />
    </main>
  ),
})
