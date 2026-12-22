import { type RefObject, useEffect, useState } from 'react'
import { formatDuration } from '@/lib/format'

const TICK_MS = 1000

interface GradingClockProps {
  /** Tổng số giây đã chấm; màn hình chấm đọc khi lưu. */
  secondsRef: RefObject<number>
}

/** Đồng hồ chấm (F07). Chỉ đếm khi trang đang mở trước mặt, nên để máy đó đi làm việc khác không bị tính. */
export function GradingClock({ secondsRef }: GradingClockProps) {
  const [seconds, setSeconds] = useState(() => secondsRef.current)
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      secondsRef.current += 1
      setSeconds(secondsRef.current)
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [secondsRef])
  return <span className="tabular-nums">Bạn đã chấm trong {formatDuration(seconds)}</span>
}
