/** Đọc luồng SSE của POST /api/exams/generate (EventSource không gửi được body nên dùng fetch). */
import {
  type DoneEvent,
  type GenerateEvent,
  GenerateEventSchema,
  type ProgressEvent,
  type QuestionEvent,
} from '@dvs/shared'
import { ApiError, errorFromResponse, invalidResponseError, isAbort, networkError } from './errors'

export interface SSEHandlers {
  onProgress?: (event: ProgressEvent) => void
  onQuestion?: (event: QuestionEvent) => void
  onDone?: (event: DoneEvent) => void
  /** Mọi thất bại: lỗi HTTP trước khi soạn, sự kiện `error`, mất kết nối giữa chừng. */
  onError?: (error: ApiError) => void
  /** Hủy để dừng soạn; hủy thì không gọi thêm handler nào. */
  signal?: AbortSignal
}

const BLOCK_SEPARATOR = /\r?\n\r?\n/

/** Nội dung các dòng `data:` của một khối sự kiện; `null` nếu khối chỉ có chú thích (ping). */
function dataOf(block: string): string | null {
  const lines = block
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice('data:'.length).replace(/^ /, ''))
  return lines.length > 0 ? lines.join('\n') : null
}

function parseEvent(data: string): GenerateEvent {
  let raw: unknown
  try {
    raw = JSON.parse(data)
  } catch {
    throw invalidResponseError()
  }
  const event = GenerateEventSchema.safeParse(raw)
  if (!event.success) throw invalidResponseError()
  return event.data
}

/** Tách luồng byte thành từng sự kiện; ranh giới gói tin có thể cắt giữa ký tự tiếng Việt. */
export async function* readEvents(
  stream: ReadableStream<Uint8Array>,
): AsyncGenerator<GenerateEvent> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      // Khối cuối chưa có dòng trống kết thúc là khối bị cắt ngang: bỏ, theo đúng chuẩn SSE.
      if (done) return
      buffer += decoder.decode(value, { stream: true })
      const blocks = buffer.split(BLOCK_SEPARATOR)
      buffer = blocks.pop() ?? ''
      for (const block of blocks) {
        const data = dataOf(block)
        if (data !== null) yield parseEvent(data)
      }
    }
  } finally {
    // Bên đọc dừng sớm (xong, lỗi) thì đóng luồng để máy chủ biết.
    await reader.cancel().catch(() => undefined)
  }
}

/** Phát một sự kiện; trả `true` nếu đó là sự kiện kết thúc luồng. */
function dispatch(event: GenerateEvent, handlers: SSEHandlers): boolean {
  switch (event.type) {
    case 'progress':
      handlers.onProgress?.(event)
      return false
    case 'question':
      handlers.onQuestion?.(event)
      return false
    case 'done':
      handlers.onDone?.(event)
      return true
    case 'error':
      handlers.onError?.(new ApiError(200, event.code, event.message))
      return true
  }
}

async function openStream(url: string, body: unknown, signal?: AbortSignal) {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
    body: JSON.stringify(body),
    ...(signal ? { signal } : {}),
  })
  if (!response.ok) throw await errorFromResponse(response)
  if (!response.body) throw networkError()
  return response.body
}

/**
 * Sự kiện của cả lượt gọi; thất bại là phần tử cuối thay vì ngoại lệ. Nhờ vậy lỗi lập trình trong handler
 * không bị bắt nhầm thành lỗi mạng.
 */
async function* streamEvents(url: string, body: unknown, signal?: AbortSignal) {
  try {
    yield* readEvents(await openStream(url, body, signal))
    // Luồng đóng mà chưa có `done` hoặc `error`: máy chủ tắt hoặc mất mạng.
    yield networkError()
  } catch (error) {
    if (signal?.aborted || isAbort(error)) return
    // fetch và reader báo mất mạng bằng TypeError.
    if (error instanceof ApiError) yield error
    else if (error instanceof TypeError) yield networkError()
    else throw error
  }
}

export async function readSSE(url: string, body: unknown, handlers: SSEHandlers): Promise<void> {
  const { signal } = handlers
  for await (const event of streamEvents(url, body, signal)) {
    if (signal?.aborted) return
    if (event instanceof ApiError) {
      handlers.onError?.(event)
      return
    }
    if (dispatch(event, handlers)) return
  }
}
