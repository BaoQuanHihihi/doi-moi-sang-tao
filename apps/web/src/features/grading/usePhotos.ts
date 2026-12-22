/** Các ảnh bài làm đang chọn (F14): thêm, bỏ, chuẩn bị từng ảnh. */
import { PHOTO_IMAGES_MAX } from '@dvs/shared'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { ImageError, prepareImage } from './imageFiles'

export interface Photo {
  id: number
  name: string
  /** Ảnh đã chuẩn bị xong; `null` khi đang chuẩn bị hoặc không dùng được. */
  ready: { file: File; url: string } | null
  error: string | null
}

export function usePhotos() {
  const [photos, setPhotos] = useState<readonly Photo[]>([])
  const nextId = useRef(1)
  const urls = useRef(new Map<number, string>())
  const removed = useRef(new Set<number>())
  const isDisposed = useRef(false)

  useEffect(() => {
    const created = urls.current
    isDisposed.current = false
    return () => {
      isDisposed.current = true
      for (const url of created.values()) URL.revokeObjectURL(url)
      created.clear()
    }
  }, [])

  const update = (id: number, patch: Partial<Photo>) =>
    setPhotos((list) => list.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)))

  const prepare = async (id: number, original: File) => {
    try {
      const file = await prepareImage(original)
      if (removed.current.has(id) || isDisposed.current) return
      const url = URL.createObjectURL(file)
      urls.current.set(id, url)
      update(id, { ready: { file, url } })
    } catch (error) {
      if (!(error instanceof ImageError)) console.error('Không chuẩn bị được ảnh', error)
      update(id, { error: error instanceof ImageError ? error.message : 'Không đọc được ảnh này.' })
    }
  }

  const add = (files: readonly File[]) => {
    const room = Math.max(0, PHOTO_IMAGES_MAX - photos.length)
    if (files.length > room) toast.error(`Gửi tối đa ${PHOTO_IMAGES_MAX} ảnh mỗi lần.`)
    const accepted = files.slice(0, room).map((file) => {
      const id = nextId.current++
      return { file, photo: { id, name: file.name, ready: null, error: null } }
    })
    setPhotos((list) => [...list, ...accepted.map(({ photo }) => photo)])
    for (const { file, photo } of accepted) void prepare(photo.id, file)
  }

  const remove = (id: number) => {
    removed.current.add(id)
    const url = urls.current.get(id)
    if (url) URL.revokeObjectURL(url)
    urls.current.delete(id)
    setPhotos((list) => list.filter((photo) => photo.id !== id))
  }

  return {
    photos,
    add,
    remove,
    files: photos.flatMap(({ ready }) => (ready ? [ready.file] : [])),
    isPreparing: photos.some(({ ready, error }) => ready === null && error === null),
  }
}
