import { type RefObject, useEffect, useRef } from 'react'

/**
 * Nút vừa bấm biến mất cùng khối chứa nó (lưu xong, thu hồi xong) thì focus rơi về đầu trang. Mỗi khi `state`
 * đổi mà focus đã rơi, đưa nó tới `target`; focus đang ở chỗ khác thì để yên.
 */
export function useFocusWhenLost(target: RefObject<HTMLElement | null>, state: unknown): void {
  const previous = useRef(state)
  useEffect(() => {
    if (previous.current === state) return
    previous.current = state
    if (document.activeElement === document.body) target.current?.focus({ preventScroll: true })
  }, [target, state])
}
