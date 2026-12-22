import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { BrandMark } from '@/components/brand/Brand'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { Button } from '@/components/ui/button'
import { messageOf } from '@/lib/errors'
import { NotebookStory } from './NotebookStory'
import { useSignInDemo } from './useAuthActions'

interface AuthLayoutProps {
  title: string
  /** Liên kết sang trang còn lại (đăng ký/đăng nhập). */
  footer: ReactNode
  redirectTo: string | undefined
  children: ReactNode
}

function DemoEntry({ redirectTo }: { redirectTo: string | undefined }) {
  const demo = useSignInDemo(redirectTo)
  return (
    <div className="mt-8">
      <p className="mb-3 text-center text-sm text-cover-ink-soft" id="demo-note">
        <span className="block">Chưa muốn tạo tài khoản?</span> Vào xem ngay với 3 học sinh có sẵn.
      </p>
      <Button
        size="lg"
        className="w-full"
        aria-describedby="demo-note"
        pending={demo.isPending}
        onClick={() =>
          demo.mutate(undefined, { onError: (error) => toast.error(messageOf(error)) })
        }
      >
        Dùng thử với dữ liệu mẫu
      </Button>
    </div>
  )
}

/**
 * Đệm trên lẻ 0,875rem để chân chữ nằm đúng dòng kẻ ô li.
 * Cuốn vở mở đôi: trái là trang ô li có bài làm, phải là mặt bìa dán nhãn vở chứa biểu mẫu.
 * Trên điện thoại biểu mẫu lên trước, trang vở nằm dưới.
 */
export function AuthLayout({ title, footer, redirectTo, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col-reverse lg:grid lg:grid-cols-[1.15fr_1fr]">
      <section className="bg-grid-paper relative flex flex-col overflow-hidden pt-[2.875rem] pr-4 pb-24 pl-24 sm:pb-16 sm:pl-32 lg:pt-[8.875rem] lg:pr-10 lg:pl-40">
        <span
          aria-hidden
          className="absolute inset-y-0 left-16 w-px bg-margin-red sm:left-24 lg:left-32"
        />
        <p className="max-w-[17ch] text-3xl leading-16 font-bold text-balance max-lg:hidden xl:text-4xl xl:leading-16">
          <span className="highlight-stroke">Mỗi buổi dạy kèm là một bước tiến có bằng chứng</span>
        </p>
        <NotebookStory className="lg:mt-8" />
      </section>

      <main className="on-cover relative flex flex-col justify-center px-4 pt-4 pb-10 sm:px-8 lg:py-10">
        <div className="mb-6 flex items-center justify-between lg:absolute lg:inset-x-6 lg:top-5 lg:mb-0">
          <span className="flex items-center gap-2.5 text-lg font-bold">
            <BrandMark className="rounded-md ring-1 ring-cover-ink-soft/40" />
            Đề Vừa Sức
          </span>
          <ThemeToggle className="text-cover-ink hover:bg-cover-raised" />
        </div>
        <div className="mx-auto w-full max-w-[27rem]">
          <p className="mb-6 text-xl font-bold text-balance lg:hidden">
            Mỗi buổi dạy kèm là một bước tiến có bằng chứng
          </p>
          <div className="notebook-label px-6 pt-7 pb-7 shadow-pop sm:px-8">
            <h1 className="mb-5 text-2xl font-bold">{title}</h1>
            {children}
            <p className="mt-5 text-sm text-ink-soft">{footer}</p>
          </div>
          <DemoEntry redirectTo={redirectTo} />
        </div>
      </main>
    </div>
  )
}
