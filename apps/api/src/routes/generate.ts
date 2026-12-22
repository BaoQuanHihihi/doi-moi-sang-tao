/** POST /api/exams/generate – soạn đề, trả tiến độ qua SSE (F03). */
import { AiError, isAiError } from '@dvs/ai'
import { type GenerateEvent, GenerateExamRequestSchema } from '@dvs/shared'
import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import { AppError, logAiError } from '../lib/errors'
import { validate } from '../lib/validate'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import { generateExam, prepareExam } from '../services/generateExam'
import type { RouteDeps } from './deps'

function toErrorEvent(error: unknown): GenerateEvent {
  if (isAiError(error)) {
    logAiError(error)
    return { type: 'error', code: error.code, message: error.message }
  }
  console.error('[soạn đề]', error)
  const { code, message } = new AiError('unknown')
  return { type: 'error', code, message: error instanceof AppError ? error.message : message }
}

export function generateRoutes(deps: RouteDeps) {
  return new Hono<{ Variables: AuthVariables }>().post(
    '/generate',
    requireAuth(deps.auth),
    validate('json', GenerateExamRequestSchema),
    async (c) => {
      // Yêu cầu sai (400), không phải học sinh của mình (404), file đính kèm hỏng (422) trả lỗi HTTP thường;
      // từ lúc gọi AI trở đi mọi lỗi đi qua sự kiện `error`.
      const prepared = await prepareExam(deps, c.get('user').id, c.req.valid('json'))
      const requestSignal = c.req.raw.signal

      return streamSSE(c, async (stream) => {
        const abort = new AbortController()
        stream.onAbort(() => abort.abort())
        const signal = AbortSignal.any([abort.signal, requestSignal])

        // onProgress là hàm đồng bộ, còn ghi luồng là bất đồng bộ: nối đuôi để giữ đúng thứ tự.
        let queue: Promise<void> = Promise.resolve()
        const send = (event: GenerateEvent) => {
          queue = queue.then(() =>
            stream.writeSSE({ event: event.type, data: JSON.stringify(event) }),
          )
        }
        try {
          const result = await generateExam(deps, prepared, {
            signal,
            onProgress: (done, total) => send({ type: 'progress', done, total }),
            onQuestion: (index, question) => send({ type: 'question', index, question }),
          })
          send({ type: 'done', ...result })
        } catch (error) {
          send(toErrorEvent(error))
        }
        await queue
      })
    },
  )
}
