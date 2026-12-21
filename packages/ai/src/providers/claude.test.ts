import { APIConnectionError, APIError, APIUserAbortError } from '@anthropic-ai/sdk'
import type { Message } from '@anthropic-ai/sdk/resources/messages/messages'
import { describe, expect, it } from 'vitest'
import { AiError, isAiError } from '../types'
import { buildClaudeParams, createClaudeClient, mapClaudeError, readClaudeMessage } from './claude'
import type { LlmRequest } from './llm'

const schema = {
  type: 'object',
  properties: { name: { type: 'string', maxLength: 10 } },
  required: ['name'],
}

function request(overrides: Partial<LlmRequest> = {}): LlmRequest {
  return {
    model: 'claude-test',
    system: 'hệ thống',
    user: 'yêu cầu',
    files: [],
    schema,
    maxOutputTokens: 1000,
    deep: false,
    ...overrides,
  }
}

function message(overrides: Partial<Message> = {}): Message {
  return {
    id: 'msg_1',
    type: 'message',
    role: 'assistant',
    model: 'claude-test',
    content: [{ type: 'text', text: '{"name":"Minh"}', citations: null }],
    stop_reason: 'end_turn',
    stop_sequence: null,
    usage: {
      input_tokens: 10,
      output_tokens: 5,
      cache_creation_input_tokens: 2,
      cache_read_input_tokens: 3,
    },
    ...overrides,
  } as Message
}

function apiError(status: number, type: string, errorCode?: string): APIError {
  const details = errorCode ? { error_code: errorCode } : undefined
  return APIError.generate(
    status,
    { type: 'error', error: { type, message: 'lỗi', ...(details ? { details } : {}) } },
    undefined,
    new Headers(),
  )
}

describe('buildClaudeParams', () => {
  it('dùng structured output của Messages API với schema đã chuyển đổi', () => {
    const params = buildClaudeParams(request())
    expect(params.output_config?.format?.type).toBe('json_schema')
    const sent = params.output_config?.format?.schema as Record<string, unknown>
    expect(sent.additionalProperties).toBe(false)
    expect(params.thinking).toBeUndefined()
    expect(params.max_tokens).toBe(1000)
    expect(params.system).toBe('hệ thống')
  })

  it('soạn kỹ → thinking adaptive; ảnh và PDF đặt trước câu lệnh', () => {
    const params = buildClaudeParams(
      request({
        deep: true,
        files: [
          { kind: 'image', mediaType: 'image/png', dataBase64: 'aW1n' },
          { kind: 'pdf', name: 'de.pdf', dataBase64: 'cGRm' },
        ],
      }),
    )
    expect(params.thinking).toEqual({ type: 'adaptive' })
    const content = params.messages[0]?.content
    expect(Array.isArray(content) && content.map((block) => block.type)).toEqual([
      'image',
      'document',
      'text',
    ])
  })
})

describe('readClaudeMessage', () => {
  it('ghép văn bản và cộng token (kể cả cache)', () => {
    expect(readClaudeMessage(message())).toEqual({
      text: '{"name":"Minh"}',
      inputTokens: 15,
      outputTokens: 5,
    })
  })

  it.each(['max_tokens', 'refusal', 'schema_enforcement_failed'] as const)(
    'dừng vì %s → invalid_output kèm token',
    (reason) => {
      try {
        readClaudeMessage(message({ stop_reason: reason }))
        expect.unreachable()
      } catch (error) {
        expect(isAiError(error) && error.code).toBe('invalid_output')
        expect(isAiError(error) && error.usage?.outputTokens).toBe(5)
      }
    },
  )
})

describe('mapClaudeError', () => {
  it.each([
    [apiError(401, 'authentication_error'), false, 'auth'],
    [apiError(403, 'permission_error'), false, 'auth'],
    [apiError(429, 'rate_limit_error'), false, 'rate_limited'],
    [apiError(402, 'billing_error'), false, 'rate_limited'],
    [apiError(413, 'invalid_request_error'), true, 'attachment'],
    [apiError(400, 'invalid_request_error', 'image_dimensions_too_large'), true, 'attachment'],
    [apiError(400, 'invalid_request_error'), false, 'unknown'],
    [apiError(529, 'overloaded_error'), false, 'network'],
    [new APIConnectionError({ message: 'mất mạng' }), false, 'network'],
    [new APIUserAbortError(), false, 'aborted'],
    [new Error('lạ'), false, 'unknown'],
  ] as const)('%s → %s', (error, hasFiles, code) => {
    const mapped = mapClaudeError(error, hasFiles)
    expect(mapped.code).toBe(code)
    expect(mapped.detail ?? '').not.toContain('sk-')
  })
})

interface FakeStream {
  on(event: 'text', listener: (delta: string) => void): FakeStream
  finalMessage(): Promise<Message>
}

function fakeSdk(result: Message | Error, deltas: string[] = []) {
  return {
    messages: {
      stream: () => {
        let listener: ((delta: string) => void) | undefined
        const stream: FakeStream = {
          on(_event, next) {
            listener = next
            return stream
          },
          async finalMessage() {
            for (const delta of deltas) listener?.(delta)
            if (result instanceof Error) throw result
            return result
          },
        }
        return stream
      },
    },
  }
}

describe('createClaudeClient', () => {
  it('stream từng mảnh văn bản và trả kết quả cuối', async () => {
    const sdk = fakeSdk(message(), ['{"name"', ':"Minh"}'])
    const client = createClaudeClient({ apiKey: 'test', sdk: sdk })
    const deltas: string[] = []
    const response = await client.complete(request({ onText: (delta) => deltas.push(delta) }))
    expect(deltas).toEqual(['{"name"', ':"Minh"}'])
    expect(response.text).toBe('{"name":"Minh"}')
  })

  it('đổi lỗi SDK thành AiError; đã hủy → aborted', async () => {
    const failing = createClaudeClient({
      apiKey: 'test',
      sdk: fakeSdk(apiError(429, 'rate_limit_error')),
    })
    await expect(failing.complete(request())).rejects.toMatchObject({ code: 'rate_limited' })
    const controller = new AbortController()
    controller.abort()
    const aborted = createClaudeClient({ apiKey: 'test', sdk: fakeSdk(new Error('x')) })
    const error = await aborted.complete(request({ signal: controller.signal })).catch((e) => e)
    expect(error).toBeInstanceOf(AiError)
    expect((error as AiError).code).toBe('aborted')
  })
})
