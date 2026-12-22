import { useEffect, useState } from 'react'

/** Giá trị chỉ đổi theo sau khi ngừng đổi `delayMs`, để không gọi máy chủ ở từng phím gõ. */
export function useDebounced<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])
  return settled
}
