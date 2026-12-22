import { createFileRoute, Link } from '@tanstack/react-router'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { SignUpForm } from '@/features/auth/SignUpForm'

export const Route = createFileRoute('/_guest/dang-ky')({
  head: () => ({ meta: [{ title: 'Tạo tài khoản | Đề Vừa Sức' }] }),
  component: SignUpPage,
})

function SignUpPage() {
  const { redirect } = Route.useSearch()
  return (
    <AuthLayout
      title="Tạo tài khoản"
      redirectTo={redirect}
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link
            to="/dang-nhap"
            search={{ redirect }}
            className="font-semibold text-ink underline underline-offset-4"
          >
            Đăng nhập
          </Link>
        </>
      }
    >
      <SignUpForm redirectTo={redirect} />
    </AuthLayout>
  )
}
