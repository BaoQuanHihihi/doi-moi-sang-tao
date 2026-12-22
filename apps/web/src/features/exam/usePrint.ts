import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export type PrintKind = 'exam' | 'answers'

/** Chờ các hình trên tờ đề vẽ xong; hình hỏng thì vẫn in phần còn lại. */
const figuresReady = () =>
  Promise.allSettled(
    [...document.querySelectorAll<HTMLImageElement>('.exam-paper img')].map((image) =>
      image.decode(),
    ),
  )

/** In đúng bản được chọn, bất kể trên màn hình đang hiện hay ẩn đáp án; in xong thì trở lại như cũ. */
export function usePrint() {
  const [printing, setPrinting] = useState<PrintKind | null>(null)
  useEffect(() => {
    const reset = () => setPrinting(null)
    window.addEventListener('afterprint', reset)
    return () => window.removeEventListener('afterprint', reset)
  }, [])
  const print = async (kind: PrintKind) => {
    // Trang phải vẽ xong bản cần in trước khi trình duyệt chụp lại.
    flushSync(() => setPrinting(kind))
    await figuresReady()
    window.print()
  }
  return { printing, print }
}
