import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/AppShell'
import { useSessionWatch } from '@/features/auth/useSessionWatch'
import { sessionQuery } from '@/lib/auth'

/** Mọi trang dưới đây cần đăng nhập (F01); chưa đăng nhập thì sang /dang-nhap rồi quay lại đúng trang. */
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    const tutor = await context.queryClient.ensureQueryData(sessionQuery)
    if (!tutor) {
      throw redirect({
        to: '/dang-nhap',
        search: location.href === '/' ? {} : { redirect: location.href },
      })
    }
    return { tutor }
  },
  component: AppLayout,
})

function AppLayout() {
  const { tutor } = Route.useRouteContext()
  useSessionWatch(tutor)
  return (
    <AppShell tutor={tutor}>
      <Outlet />
    </AppShell>
  )
}
