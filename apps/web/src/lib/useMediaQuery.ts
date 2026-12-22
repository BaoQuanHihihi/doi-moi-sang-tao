import { useSyncExternalStore } from 'react'

/** Từ cỡ này có cột phải; trùng với điểm ngắt `lg` của Tailwind. */
export const DESKTOP_QUERY = '(min-width: 64rem)'

/** Dùng khi hai cỡ màn hình cần hai cây thành phần khác nhau; khác mỗi kiểu dáng thì dùng lớp `lg:`. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    () => matchMedia(query).matches,
  )
}
