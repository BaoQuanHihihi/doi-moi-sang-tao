import type { Tutor } from '@dvs/shared'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'
import { sessionQuery } from '@/lib/auth'
import { clearAccountData, reloadAccountData } from '@/lib/queryClient'

/**
 * Theo dõi phiên khi đang mở ứng dụng. Cookie dùng chung giữa các tab, nên mỗi lần quay lại tab phải hỏi lại:
 * nếu tab khác đã đăng xuất hoặc đổi tài khoản thì bỏ dữ liệu cũ và nạp lại route.
 */
export function useSessionWatch(tutor: Tutor): void {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data } = useQuery({ ...sessionQuery, refetchOnWindowFocus: 'always' })
  // `undefined` là chưa biết (đang tải); `null` là đã đăng xuất.
  const changed = data !== undefined && data?.id !== tutor.id
  const signedOut = data === null
  useEffect(() => {
    if (!changed) return
    if (signedOut) clearAccountData(queryClient)
    else void reloadAccountData(queryClient)
    void router.invalidate()
  }, [changed, signedOut, queryClient, router])
}
