import { cn } from 'cn'
import { X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import type { ReactNode, RefObject } from 'react'
import { overlayClass } from './dialog'

interface BottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** Nút đã mở ngăn kéo; đóng lại thì trả focus về đây. */
  returnFocusRef: RefObject<HTMLElement | null>
  /** Đang `true` thì phím Esc thuộc về việc khác (hủy kéo), không đóng ngăn. */
  keepOnEscapeRef: RefObject<boolean>
  children: ReactNode
}

/** Ngăn kéo dưới của điện thoại, chừa một dải phía trên để thấy trang phía sau. */
export function BottomSheet({
  open,
  onOpenChange,
  title,
  returnFocusRef,
  keepOnEscapeRef,
  children,
}: BottomSheetProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={overlayClass} />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            if (keepOnEscapeRef.current) event.preventDefault()
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            returnFocusRef.current?.focus()
          }}
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 flex h-[88dvh] flex-col rounded-t-lg border-t border-rule bg-paper text-ink shadow-pop duration-200',
            'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom',
          )}
        >
          <header className="flex items-center justify-between gap-4 py-1.5 pr-2 pl-4">
            <DialogPrimitive.Title className="text-lg font-bold">{title}</DialogPrimitive.Title>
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
