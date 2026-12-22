/** Vào/ra tài khoản: đổi phiên, dọn cache của tài khoản cũ, chuyển trang. */
import type { SignIn, SignUp } from '@dvs/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { sessionQuery, signIn, signInDemo, signOut, signUp } from '@/lib/auth'
import { ApiError } from '@/lib/errors'
import { clearAccountData } from '@/lib/queryClient'

function useEnter<T>(enter: (input: T) => Promise<unknown>, redirectTo: string | undefined) {
  const queryClient = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async (input: T) => {
      await enter(input)
      clearAccountData(queryClient)
      const tutor = await queryClient.fetchQuery({ ...sessionQuery, staleTime: 0 })
      // Đăng nhập xong mà không có phiên: trình duyệt đã chặn cookie.
      if (!tutor) {
        throw new ApiError(
          0,
          'no_session',
          'Trình duyệt chưa lưu được phiên đăng nhập. Bật cookie rồi thử lại.',
        )
      }
      router.history.push(redirectTo ?? '/')
    },
  })
}

export const useSignIn = (redirectTo?: string) => useEnter<SignIn>(signIn, redirectTo)
export const useSignUp = (redirectTo?: string) => useEnter<SignUp>(signUp, redirectTo)
export const useSignInDemo = (redirectTo?: string) => useEnter<void>(signInDemo, redirectTo)

export function useSignOut() {
  const queryClient = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async () => {
      await signOut()
      // Đặt phiên về null trước, nếu không trang đăng nhập thấy phiên cũ trong cache và đẩy ngược về "/".
      queryClient.setQueryData(sessionQuery.queryKey, null)
      await router.navigate({ to: '/dang-nhap' })
      clearAccountData(queryClient)
    },
  })
}
