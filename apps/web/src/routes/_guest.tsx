import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { sessionQuery } from '@/lib/auth'
import { safeRedirect } from '@/lib/redirect'

const GuestSearchSchema = z.object({
  /** Trang cần quay lại sau khi đăng nhập; chỉ nhận đường dẫn trong ứng dụng. */
  redirect: z.unknown().transform(safeRedirect).optional(),
})

/** Đăng nhập và đăng ký; đã có phiên thì vào thẳng ứng dụng. */
export const Route = createFileRoute('/_guest')({
  validateSearch: GuestSearchSchema,
  beforeLoad: async ({ context, search }) => {
    const tutor = await context.queryClient.ensureQueryData(sessionQuery)
    if (tutor) throw redirect({ href: search.redirect ?? '/' })
  },
})
