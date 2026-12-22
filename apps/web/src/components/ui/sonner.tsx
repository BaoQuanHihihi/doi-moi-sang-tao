import { Check, Info, TriangleAlert, X } from 'lucide-react'
import { Toaster as Sonner } from 'sonner'
import { useTheme } from '@/lib/theme'

/** Thông báo ngắn. Gọi `toast.success(...)`, `toast.error(...)` từ gói `sonner`. */
export function Toaster() {
  const { theme } = useTheme()
  return (
    <Sonner
      theme={theme}
      position="top-center"
      containerAriaLabel="Thông báo"
      icons={{
        success: <Check className="size-5 text-filled" strokeWidth={3} aria-hidden />,
        error: <X className="size-5 text-pen-red" strokeWidth={3} aria-hidden />,
        warning: <TriangleAlert className="size-5 text-gap" aria-hidden />,
        info: <Info className="size-5 text-filling" aria-hidden />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center gap-3 rounded-lg border border-rule bg-sheet px-4 py-3 font-sans text-sm font-medium text-ink shadow-pop',
          description: 'font-normal text-ink-soft',
          actionButton:
            'ml-auto h-9 shrink-0 rounded-md border-[1.5px] border-rule-strong px-3 font-semibold hover:border-ink hover:bg-paper-deep pointer-coarse:h-11',
        },
      }}
    />
  )
}
