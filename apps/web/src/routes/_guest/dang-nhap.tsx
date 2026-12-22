import { createFileRoute, Link } from '@tanstack/react-router'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { SignInForm } from '@/features/auth/SignInForm'

export const Route = createFileRoute('/_guest/dang-nhap')({
  head: () => ({ meta: [{ title: 'Đăng nhập | Đề Vừa Sức' }] }),
  component: SignInPage,
})

function SignInPage() {
  const { redirect } = Route.useSearch()
  return (
    <AuthLayout
      title="Đăng nhập"
      redirectTo={redirect}
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link
            to="/dang-ky"
            search={{ redirect }}
            className="font-semibold text-ink underline underline-offset-4"
          >
            Tạo tài khoản
          </Link>
        </>
      }
    >
      <SignInForm redirectTo={redirect} />
    </AuthLayout>
  )
}
