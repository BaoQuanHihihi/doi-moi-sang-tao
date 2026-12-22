import type { ResultStatus } from '@dvs/shared'
import { useEffect, useEffectEvent } from 'react'

const STATUS_KEYS: Readonly<Record<string, ResultStatus>> = {
  '1': 'correct',
  '2': 'wrong',
  '3': 'skipped',
}
/** Ở những chỗ này phím bấm đã có nghĩa riêng: đang gõ chữ, đang chọn trong nhóm bằng mũi tên. */
const BUSY_SELECTOR = 'input, textarea, select, [role="radiogroup"], [role="dialog"], [role="menu"]'

interface GradingKeys {
  isEnabled: boolean
  onStatus: (status: ResultStatus) => void
  onSkipNote: () => void
  /** +1 câu sau, −1 câu trước. */
  onMove: (step: 1 | -1) => void
}

/** Phím tắt khi chấm: 1 Đúng, 2 Sai, 3 Bỏ trống, N Không ghi chú, ↓ ↑ chuyển câu. */
export function useGradingKeys({ isEnabled, onStatus, onSkipNote, onMove }: GradingKeys): void {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    const { target, key } = event
    if (!isEnabled) return
    if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return
    if (target instanceof Element && target.closest(BUSY_SELECTOR)) return
    const status = STATUS_KEYS[key]
    const isSkipNote = key === 'n' || key === 'N'
    // Giữ phím không được chấm liền nhiều câu.
    if (event.repeat && (status || isSkipNote)) return
    if (status) onStatus(status)
    else if (isSkipNote) onSkipNote()
    else if (key === 'ArrowDown') onMove(1)
    else if (key === 'ArrowUp') onMove(-1)
    else return
    event.preventDefault()
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => handle(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
