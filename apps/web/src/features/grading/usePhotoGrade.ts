import { type PhotoGradeItem, PhotoGradeOutputSchema } from '@dvs/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { client, request } from '@/lib/api'
import { isAbort } from '@/lib/errors'
import { usageQuery } from '@/lib/queries'

/** Gửi ảnh cho AI đọc (F14). Dừng hoặc rời trang thì hủy lời gọi; `null` là đã dừng. */
export function usePhotoGrade(examId: string) {
  const queryClient = useQueryClient()
  const running = useRef<AbortController | null>(null)
  useEffect(() => () => running.current?.abort(), [])

  const read = useMutation({
    mutationFn: async (images: File[]): Promise<PhotoGradeItem[] | null> => {
      const abort = new AbortController()
      running.current = abort
      try {
        const { items } = await request(
          client.exams[':id']['photo-grade'].$post(
            { param: { id: examId }, form: { images } },
            { init: { signal: abort.signal } },
          ),
          PhotoGradeOutputSchema,
        )
        return items
      } catch (error) {
        if (isAbort(error)) return null
        throw error
      }
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: usageQuery.queryKey }),
  })
  return { read, stop: () => running.current?.abort() }
}
