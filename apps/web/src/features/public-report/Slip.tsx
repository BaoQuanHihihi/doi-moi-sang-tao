import type { ReactNode } from 'react'
import { BrandMark } from '@/components/brand/Brand'

/** Tờ phiếu viền kép trên mặt giấy, không có khung ứng dụng. */
export function Slip({ footnote, children }: { footnote?: string; children: ReactNode }) {
  return (
    <main className="min-h-dvh px-3 py-4 sm:px-6 sm:py-12">
      <article className="notebook-label mx-auto max-w-[46rem] px-5 pt-9 pb-9 shadow-pop sm:px-12 sm:pt-12 sm:pb-12">
        {children}
      </article>
      <footer className="mx-auto mt-6 mb-2 flex max-w-[46rem] items-start gap-3 px-2 text-sm text-pretty text-ink-soft">
        <BrandMark className="size-6 shrink-0" />
        <p>
          <span className="font-semibold text-ink">Đề Vừa Sức</span>, sổ theo dõi của gia sư Toán.
          {footnote && ` ${footnote}`}
        </p>
      </footer>
    </main>
  )
}
