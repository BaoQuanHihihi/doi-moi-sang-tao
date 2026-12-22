import { createRouter } from '@tanstack/react-router'
import { RouteError, RouteNotFound, RoutePending } from '@/components/feedback/RouteFallbacks'
import { createQueryClient } from '@/lib/queryClient'
import { routeTree } from './routeTree.gen'

// Phiên hết hạn giữa chừng: nạp lại route để `_app` chuyển sang trang đăng nhập kèm đường quay lại.
export const queryClient = createQueryClient(() => void router.invalidate())

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  // TanStack Query giữ cache; router không giữ bản riêng.
  defaultPreloadStaleTime: 0,
  defaultPendingComponent: RoutePending,
  defaultErrorComponent: RouteError,
  defaultNotFoundComponent: RouteNotFound,
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
