import { PARENT_MESSAGE_MAX } from '@dvs/shared'
import { cn } from 'cn'
import { Copy } from 'lucide-react'
import { type ReactNode, useId, useRef } from 'react'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { useFocusWhenLost } from '@/lib/useFocusWhenLost'
import { lengthOf, messageError } from './reportDraft'

interface MessageSheetProps {
  message: string
  onChange: (message: string) => void
  /** Trả `false` khi trình duyệt không cho chép: chọn sẵn chữ để chép tay. */
  onCopy: () => Promise<boolean>
  /** Thanh lưu, khi tin nhắn đã sửa. */
  saveBar: ReactNode
}

/** Khung xem trước tin nhắn như trong ô chat; sửa thẳng tại chỗ rồi sao chép sang Zalo. */
export function MessageSheet({ message, onChange, onCopy, saveBar }: MessageSheetProps) {
  const counterId = useId()
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const copyRef = useRef<HTMLButtonElement>(null)
  useFocusWhenLost(copyRef, Boolean(saveBar))
  const error = messageError(message)
  return (
    <Sheet
      title="Tin nhắn gửi phụ huynh"
      aside={<span className="text-sm text-ink-soft max-sm:hidden">Bấm vào chữ để sửa</span>}
    >
      <div className="bg-paper-deep/70 px-4 pt-5 pb-4 sm:px-6">
        <div className="relative ml-auto max-w-[38rem]">
          <textarea
            ref={fieldRef}
            aria-label="Nội dung tin nhắn"
            aria-describedby={counterId}
            aria-invalid={error ? true : undefined}
            value={message}
            onChange={(event) => onChange(event.target.value)}
            rows={9}
            className="field-sizing-content block min-h-40 w-full resize-none rounded-2xl rounded-br-sm border border-rule-strong/60 bg-sheet px-4.5 py-3.5 text-base text-ink shadow-sheet hover:border-ink aria-invalid:border-pen-red"
          />
          <p
            id={counterId}
            className={cn(
              'mt-2 flex flex-wrap justify-between gap-x-4 text-sm',
              error ? 'font-medium text-pen-red' : 'text-ink-soft',
            )}
          >
            <span role="status">{error}</span>
            <span className="ml-auto tabular-nums">
              {lengthOf(message)}/{PARENT_MESSAGE_MAX} ký tự
            </span>
          </p>
        </div>
      </div>
      <div className="grid gap-3 border-t border-rule p-5">
        {saveBar}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            ref={copyRef}
            className="max-sm:w-full"
            disabled={error !== undefined}
            onClick={async () => {
              if (!(await onCopy())) fieldRef.current?.select()
            }}
          >
            <Copy aria-hidden />
            Sao chép tin nhắn
          </Button>
          <p className="text-sm text-ink-soft">Rồi dán vào Zalo của phụ huynh.</p>
        </div>
      </div>
    </Sheet>
  )
}
