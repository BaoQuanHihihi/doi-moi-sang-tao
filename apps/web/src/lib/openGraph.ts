import { useEffect } from 'react'

export interface OpenGraph {
  title: string
  description: string
}

const tagOf = (name: keyof OpenGraph) =>
  document.head.querySelector<HTMLMetaElement>(`meta[property="og:${name}"]`)

/**
 * Đổi thẻ Open Graph có sẵn trong index.html theo trang đang mở, rời trang thì trả lại. Sửa tại chỗ thay vì
 * để route thêm thẻ mới, vì hai thẻ og:title thì trình đọc liên kết lấy thẻ đầu (thẻ chung).
 * Chỉ có tác dụng với trình đọc có chạy JavaScript; bản production còn được máy chủ chèn sẵn thẻ cho Zalo
 * (apps/api/src/web.ts).
 */
export function useOpenGraph({ title, description }: OpenGraph): void {
  useEffect(() => {
    const next = { title, description }
    const restores = (['title', 'description'] as const).map((name) => {
      const tag = tagOf(name)
      const original = tag?.content
      if (tag) tag.content = next[name]
      return () => {
        if (tag && original !== undefined) tag.content = original
      }
    })
    return () => {
      for (const restore of restores) restore()
    }
  }, [title, description])
}
