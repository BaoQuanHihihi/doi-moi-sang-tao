import { cn } from 'cn'
import { X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import type { ReactNode, RefObject } from 'react'
import { overlayClass } from './dialog'

interface DrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  /** Nút đã mở ngăn kéo; đóng lại thì trả focus về đây. */
  returnFocusRef: RefObject<HTMLElement | null>
  /** `wide`: đủ chỗ cho biểu mẫu và bản xem trước cạnh nhau trên máy tính. */
  size?: 'default' | 'wide'
  /** Ngăn kéo chỉ để xem: bấm ra ngoài thì đóng, vì không có gì để mất. */
  dismissOnOutsideClick?: boolean
  children: ReactNode
}

/**
 * Ngăn kéo bên phải cho biểu mẫu dài; trên điện thoại chiếm cả màn hình. Mặc định bấm ra ngoài
 * không đóng, để lỡ tay không mất phần đang gõ; đóng bằng nút X hoặc Esc.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  returnFocusRef,
  size = 'default',
  dismissOnOutsideClick = false,
  children,
}: DrawerProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={overlayClass} />
        <DialogPrimitive.Content
          onInteractOutside={(event) => {
            if (!dismissOnOutsideClick) event.preventDefault()
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            returnFocusRef.current?.focus()
          }}
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cn(
            'fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-rule bg-sheet text-ink shadow-pop duration-200',
            size === 'wide' ? 'sm:max-w-[34rem] lg:max-w-[62rem]' : 'sm:max-w-[30rem]',
            'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:animate-in data-[state=open]:slide-in-from-right',
          )}
        >
          <header className="flex items-start justify-between gap-4 border-b border-rule py-3 pr-2 pl-5">
            <div className="pt-1.5">
              <DialogPrimitive.Title className="text-xl font-bold">{title}</DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="text-sm text-pretty text-ink-soft">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close
              aria-label="Đóng"
              className="grid size-11 shrink-0 place-items-center rounded-md text-ink-soft hover:bg-paper-deep hover:text-ink"
            >
              <X className="size-5" aria-hidden />
            </DialogPrimitive.Close>
          </header>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
