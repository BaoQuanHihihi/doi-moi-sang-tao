/** Tải file đính kèm (F13): mỗi file một lời gọi, gỡ được khi đang tải. */
import {
  ATTACHMENTS_MAX,
  DOCUMENT_MAX_BYTES,
  IMAGE_MAX_BYTES,
  type UploadedFile,
  UploadedFileSchema,
} from '@dvs/shared'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { client, request } from '@/lib/api'
import { isAbort, messageOf } from '@/lib/errors'
import { formatFileSize } from '@/lib/format'

export interface Upload {
  id: number
  name: string
  size: number
  status: 'uploading' | 'ready' | 'failed'
  /** Kết quả máy chủ trả về khi `ready`. */
  file?: UploadedFile
  error?: string
}

const sizeLimitOf = (file: File) =>
  file.type.startsWith('image/') ? IMAGE_MAX_BYTES : DOCUMENT_MAX_BYTES

export function useUploads() {
  const [uploads, setUploads] = useState<readonly Upload[]>([])
  const nextId = useRef(1)
  const aborts = useRef(new Map<number, AbortController>())
  const send = useMutation({
    mutationFn: ({ file, signal }: { file: File; signal: AbortSignal }) =>
      request(client.uploads.$post({ form: { file } }, { init: { signal } }), UploadedFileSchema),
  })

  useEffect(() => {
    const running = aborts.current
    return () => {
      for (const abort of running.values()) abort.abort()
    }
  }, [])

  const update = (id: number, patch: Partial<Upload>) =>
    setUploads((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)))

  const start = async (id: number, file: File) => {
    const abort = new AbortController()
    aborts.current.set(id, abort)
    try {
      const uploaded = await send.mutateAsync({ file, signal: abort.signal })
      update(id, { status: 'ready', file: uploaded })
    } catch (error) {
      if (!isAbort(error)) update(id, { status: 'failed', error: messageOf(error) })
    } finally {
      aborts.current.delete(id)
    }
  }

  const add = (files: readonly File[]) => {
    const room = ATTACHMENTS_MAX - uploads.length
    if (files.length > room) toast.error(`Đính kèm tối đa ${ATTACHMENTS_MAX} file.`)
    const accepted = files.slice(0, Math.max(0, room)).map((file) => {
      const id = nextId.current++
      const limit = sizeLimitOf(file)
      const upload: Upload = { id, name: file.name, size: file.size, status: 'uploading' }
      return file.size > limit
        ? {
            file,
            upload: {
              ...upload,
              status: 'failed' as const,
              error: `File quá lớn, tối đa ${formatFileSize(limit)}.`,
            },
          }
        : { file, upload }
    })
    setUploads((list) => [...list, ...accepted.map(({ upload }) => upload)])
    for (const { file, upload } of accepted) {
      if (upload.status === 'uploading') void start(upload.id, file)
    }
  }

  const remove = (id: number) => {
    aborts.current.get(id)?.abort()
    setUploads((list) => list.filter((item) => item.id !== id))
  }

  return {
    uploads,
    add,
    remove,
    isUploading: uploads.some((item) => item.status === 'uploading'),
    fileIds: uploads.flatMap((item) => (item.file ? [item.file.fileId] : [])),
  }
}
