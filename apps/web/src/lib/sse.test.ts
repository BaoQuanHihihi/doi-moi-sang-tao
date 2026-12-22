import { afterEach, describe, expect, test, vi } from 'vitest'
import { readSSE, type SSEHandlers } from './sse'

const encoder = new TextEncoder()
const frame = (event: object) => `event: x\ndata: ${JSON.stringify(event)}\n\n`

/** Luồng phát lần lượt từng mảnh byte. */
function streamOf(...chunks: Uint8Array[]) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk)
      controller.close()
    },
  })
}

const respondWith = (response: Response) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => response),
  )

function handlers() {
  return {
    onProgress: vi.fn(),
    onQuestion: vi.fn(),
    onDone: vi.fn(),
    onError: vi.fn(),
  } satisfies SSEHandlers
}

afterEach(() => vi.unstubAllGlobals())

describe('readSSE', () => {
  test('gửi POST kèm cookie, phát sự kiện đúng thứ tự', async () => {
    const calls = handlers()
    respondWith(
      new Response(
        streamOf(
          encoder.encode(
            frame({ type: 'progress', done: 1, total: 2 }) +
              frame({ type: 'progress', done: 2, total: 2 }) +
              frame({ type: 'done', examId: 'de-1' }),
          ),
        ),
      ),
    )
    await readSSE('/api/exams/generate', { a: 1 }, calls)
    expect(fetch).toHaveBeenCalledWith(
      '/api/exams/generate',
      expect.objectContaining({ method: 'POST', credentials: 'include', body: '{"a":1}' }),
    )
    expect(calls.onProgress.mock.calls.map(([event]) => event.done)).toEqual([1, 2])
    expect(calls.onDone).toHaveBeenCalledWith({
      type: 'done',
      examId: 'de-1',
      trimmed: 0,
      missing: 0,
    })
    expect(calls.onError).not.toHaveBeenCalled()
  })

  test('gói tin cắt giữa ký tự có dấu và giữa hai sự kiện vẫn đọc đúng', async () => {
    const calls = handlers()
    const message = 'Đã dùng hết lượt AI trong lúc này.'
    const bytes = encoder.encode(
      `: ping\n\n${frame({ type: 'error', code: 'rate_limited', message })}`,
    )
    respondWith(new Response(streamOf(...Array.from(bytes, (byte) => new Uint8Array([byte])))))
    await readSSE('/x', {}, calls)
    expect(calls.onError).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ code: 'rate_limited', message }),
    )
  })

  test('luồng đóng trước khi xong → lỗi mạng', async () => {
    const calls = handlers()
    respondWith(
      new Response(streamOf(encoder.encode(frame({ type: 'progress', done: 1, total: 2 })))),
    )
    await readSSE('/x', {}, calls)
    expect(calls.onError).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ code: 'network' }),
    )
  })

  test('lỗi HTTP trước khi soạn → thông báo của máy chủ', async () => {
    const calls = handlers()
    respondWith(
      Response.json(
        { error: { code: 'validation_error', message: 'Dữ liệu chưa hợp lệ.' } },
        { status: 400 },
      ),
    )
    await readSSE('/x', {}, calls)
    expect(calls.onError).toHaveBeenCalledWith(
      expect.objectContaining({ status: 400, message: 'Dữ liệu chưa hợp lệ.' }),
    )
  })

  test('sự kiện sai định dạng → báo lỗi, không ném ra ngoài', async () => {
    const calls = handlers()
    respondWith(new Response(streamOf(encoder.encode('data: {hỏng\n\n'))))
    await readSSE('/x', {}, calls)
    expect(calls.onError).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'invalid_response' }),
    )
  })

  test('khối cuối bị cắt ngang → lỗi mạng, không phải lỗi dữ liệu', async () => {
    const calls = handlers()
    respondWith(new Response(streamOf(encoder.encode('data: {"type":"prog'))))
    await readSSE('/x', {}, calls)
    expect(calls.onError).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ code: 'network' }),
    )
  })

  test('lỗi trong handler nổi lên, không bị báo thành mất mạng', async () => {
    const calls = handlers()
    calls.onDone.mockImplementation(() => {
      throw new TypeError('lỗi lập trình')
    })
    respondWith(new Response(streamOf(encoder.encode(frame({ type: 'done', examId: 'de-1' })))))
    await expect(readSSE('/x', {}, calls)).rejects.toThrow('lỗi lập trình')
    expect(calls.onError).not.toHaveBeenCalled()
  })

  test('mất mạng khi gửi → lỗi mạng; bấm Dừng → im lặng', async () => {
    const offline = handlers()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await readSSE('/x', {}, offline)
    expect(offline.onError).toHaveBeenCalledWith(expect.objectContaining({ code: 'network' }))

    const stopped = handlers()
    const abort = new AbortController()
    abort.abort()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new DOMException('dừng', 'AbortError')))
    await readSSE('/x', {}, { ...stopped, signal: abort.signal })
    expect(stopped.onError).not.toHaveBeenCalled()
  })
})
