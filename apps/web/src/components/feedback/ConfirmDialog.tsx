import { type ReactNode, type RefObject, useRef, useState } from 'react'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

interface ConfirmStep {
  title: string
  description: string
}

interface ConfirmDialogProps {
  /** Nút mở hộp thoại. Mở từ nơi khác (mục trong menu) thì bỏ trống và dùng `open`. */
  trigger?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Khi không có `trigger`: phần tử nhận lại focus lúc hộp thoại đóng. */
  returnFocusRef?: RefObject<HTMLElement | null>
  /** Bước 1: nói rõ hậu quả. */
  first: ConfirmStep
  /** Bước 2: hỏi lại lần cuối. */
  second: ConfirmStep
  /** Nhãn nút thực hiện, trùng với tên hành động, ví dụ "Xóa vĩnh viễn". */
  confirmLabel: string
  /** Trả Promise thì hộp thoại chờ xong mới đóng; ném lỗi thì giữ nguyên để thử lại. */
  onConfirm: () => Promise<unknown> | unknown
}

type Phase = 'first' | 'second' | 'working'

/** Xác nhận 2 bước cho việc không hoàn tác được (xóa học sinh, khôi phục dữ liệu). */
export function ConfirmDialog({
  trigger,
  open: controlledOpen,
  onOpenChange,
  returnFocusRef,
  first,
  second,
  confirmLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const [ownOpen, setOwnOpen] = useState(false)
  const open = controlledOpen ?? ownOpen
  const [phase, setPhase] = useState<Phase>('first')
  const cancelRef = useRef<HTMLButtonElement>(null)
  const step = phase === 'first' ? first : second

  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
    // Lần mở sau luôn bắt đầu từ bước 1.
    if (!next) setPhase('first')
  }

  const changeOpen = (next: boolean) => {
    if (phase !== 'working') setOpen(next)
  }

  const advance = () => {
    setPhase('second')
    // Đưa focus về "Hủy" để bấm Enter hai lần liên tiếp không vô tình xác nhận.
    cancelRef.current?.focus()
  }

  const confirm = async () => {
    setPhase('working')
    try {
      await onConfirm()
      setOpen(false)
    } catch {
      // Nơi gọi đã báo lỗi bằng toast; giữ hộp thoại mở để bấm lại.
      setPhase('second')
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={changeOpen}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent
        onCloseAutoFocus={(event) => {
          if (!returnFocusRef) return
          event.preventDefault()
          returnFocusRef.current?.focus()
        }}
      >
        <div aria-live="polite">
          <p className="text-sm text-ink-soft">Bước {phase === 'first' ? 1 : 2}/2</p>
          <AlertDialogTitle className="mt-1">{step.title}</AlertDialogTitle>
          <AlertDialogDescription>{step.description}</AlertDialogDescription>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel asChild>
            <Button ref={cancelRef} variant="outline" disabled={phase === 'working'}>
              Hủy
            </Button>
          </AlertDialogCancel>
          {phase === 'first' ? (
            <Button key="next" variant="ink" onClick={advance}>
              Tiếp tục
            </Button>
          ) : (
            <Button
              key="confirm"
              variant="destructive"
              onClick={confirm}
              pending={phase === 'working'}
            >
              {confirmLabel}
            </Button>
          )}
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
