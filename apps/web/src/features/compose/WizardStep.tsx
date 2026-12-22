import { cn } from 'cn'
import { ChevronDown } from 'lucide-react'
import { type ReactNode, type Ref, useId } from 'react'

interface WizardStepProps {
  number: number
  title: string
  /** Tóm tắt lựa chọn, hiện khi bước đang gập. */
  summary: string
  isOpen: boolean
  error?: string | undefined
  headerRef: Ref<HTMLButtonElement>
  onOpen: () => void
  children: ReactNode
}

/** Một bước trong tờ yêu cầu: số thứ tự ghi ngoài lề đỏ, bước đang làm mở ra, bước khác gập còn một dòng. */
export function WizardStep({
  number,
  title,
  summary,
  isOpen,
  error,
  headerRef,
  onOpen,
  children,
}: WizardStepProps) {
  const panelId = useId()
  const errorId = useId()
  return (
    <li className="grid grid-cols-[2.75rem_minmax(0,1fr)] sm:grid-cols-[4rem_minmax(0,1fr)]">
      <span
        aria-hidden
        className={cn(
          'border-r border-margin-red pt-3.5 text-center text-xl tabular-nums sm:pr-1',
          isOpen ? 'font-bold text-ink' : 'font-medium text-ink-soft',
        )}
      >
        {number}
      </span>
      <div className="min-w-0">
        <h3>
          <button
            ref={headerRef}
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            aria-describedby={error ? errorId : undefined}
            onClick={onOpen}
            className={cn(
              'flex min-h-14 w-full scroll-mt-20 items-center gap-3 px-4 py-2.5 text-left outline-offset-[-3px] sm:px-5',
              !isOpen && 'hover:bg-paper-deep',
            )}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold">
                <span className="sr-only">Bước {number}: </span>
                {title}
              </span>
              {!isOpen && (
                <span className="line-clamp-2 text-sm font-normal text-ink-soft">{summary}</span>
              )}
            </span>
            {!isOpen && <ChevronDown className="size-5 shrink-0 text-ink-soft" aria-hidden />}
          </button>
        </h3>
        {error && (
          <p
            id={errorId}
            role="alert"
            className="mx-4 mb-3 rounded-sm bg-gap-wash px-3 py-2.5 text-sm font-medium text-pen-red sm:mx-5"
          >
            {error}
          </p>
        )}
        <div id={panelId} hidden={!isOpen} className="px-4 pb-5 sm:px-5">
          {isOpen && children}
        </div>
      </div>
    </li>
  )
}
