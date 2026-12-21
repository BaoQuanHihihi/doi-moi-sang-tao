import { ApiError, FinishReason, type GenerateContentResponse, ThinkingLevel } from '@google/genai'
import { describe, expect, it } from 'vitest'
import { examJsonSchema } from '../wire'
import {
  buildGeminiParams,
  createGeminiClient,
  mapGeminiError,
  sanitizeGeminiSchema,
} from './gemini'
import type { LlmRequest } from './llm'

const ALLOWED = new Set([
  '$id',
  '$defs',
  '$ref',
  '$anchor',
  'type',
  'format',
  'title',
  'description',
  'enum',
  'items',
  'prefixItems',
  'minItems',
  'maxItems',
  'minimum',
  'maximum',
  'anyOf',
  'oneOf',
  'properties',
  'additionalProperties',
  'required',
  'propertyOrdering',
])

function collectKeys(schema: unknown, keys: Set<string>, parentKey = ''): Set<string> {
  if (Array.isArray(schema)) {
    for (const item of schema) collectKeys(item, keys, parentKey)
  } else if (typeof schema === 'object' && schema !== null) {
    for (const [key, value] of Object.entries(schema)) {
      if (parentKey !== 'properties' && parentKey !== '$defs') keys.add(key)
      if (key !== 'enum' && key !== 'required' && key !== 'propertyOrdering') {
        collectKeys(value, keys, key)
      }
    }
  }
  return keys
}

function request(overrides: Partial<LlmRequest> = {}): LlmRequest {
  return {
    model: 'gemini-test',
    system: 'hệ thống',
    user: 'yêu cầu',
    files: [],
    schema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
    maxOutputTokens: 1000,
    deep: false,
    ...overrides,
  }
}

describe('sanitizeGeminiSchema', () => {
  it('chỉ giữ từ khóa Gemini hỗ trợ, const → enum, thêm propertyOrdering', () => {
    const result = sanitizeGeminiSchema({
      $schema: 'x',
      type: 'object',
      properties: {
        b: { type: 'string', maxLength: 5, pattern: '^a' },
        a: { const: 'mcq' },
      },
      required: ['a', 'b'],
      additionalProperties: false,
    })
    expect(result).toEqual({
      type: 'object',
      properties: { b: { type: 'string' }, a: { enum: ['mcq'] } },
      required: ['a', 'b'],
      additionalProperties: false,
      propertyOrdering: ['b', 'a'],
    })
  })

  it('schema đề thật sau khi lọc chỉ còn từ khóa hợp lệ', () => {
    const schema = examJsonSchema({
      skillIds: ['g6.luy-thua.tinh-gia-tri'],
      types: ['mcq', 'essay'],
      withHeader: true,
    })
    const keys = collectKeys(sanitizeGeminiSchema(schema), new Set())
    expect([...keys].filter((key) => !ALLOWED.has(key))).toEqual([])
  })
})

describe('buildGeminiParams', () => {
  it('JSON mode + responseJsonSchema; ảnh/PDF qua inlineData; soạn kỹ → thinkingLevel HIGH', () => {
    const controller = new AbortController()
    const params = buildGeminiParams(
      request({
        deep: true,
        signal: controller.signal,
        files: [{ kind: 'pdf', name: 'de.pdf', dataBase64: 'cGRm' }],
      }),
    )
    expect(params.config?.responseMimeType).toBe('application/json')
    expect(params.config?.responseJsonSchema).toBeTruthy()
    expect(params.config?.thinkingConfig?.thinkingLevel).toBe(ThinkingLevel.HIGH)
    expect(params.config?.abortSignal).toBe(controller.signal)
    expect(params.contents).toEqual([
      {
        role: 'user',
        parts: [{ inlineData: { mimeType: 'application/pdf', data: 'cGRm' } }, { text: 'yêu cầu' }],
      },
    ])
  })
})

describe('mapGeminiError', () => {
  it.each([
    [
      new ApiError({ message: 'API key not valid. Please pass a valid API key.', status: 400 }),
      false,
      'auth',
    ],
    [new ApiError({ message: 'forbidden', status: 403 }), false, 'auth'],
    [new ApiError({ message: 'quota', status: 429 }), false, 'rate_limited'],
    [new ApiError({ message: 'Unable to process input image', status: 400 }), true, 'attachment'],
    [new ApiError({ message: 'bad', status: 400 }), false, 'unknown'],
    [new ApiError({ message: 'unavailable', status: 503 }), false, 'network'],
    [new TypeError('fetch failed'), false, 'network'],
    [Object.assign(new Error('aborted'), { name: 'AbortError' }), false, 'aborted'],
  ] as const)('%s → %s', (error, hasFiles, code) => {
    expect(mapGeminiError(error, hasFiles).code).toBe(code)
  })
})

function chunk(
  text: string,
  extra: Partial<GenerateContentResponse> = {},
): GenerateContentResponse {
  return {
    candidates: [{ content: { role: 'model', parts: [{ text }] } }],
    ...extra,
  } as GenerateContentResponse
}

function fakeSdk(chunks: GenerateContentResponse[]) {
  return {
    models: {
      generateContentStream: async () =>
        (async function* stream() {
          yield* chunks
        })(),
    },
  }
}

describe('createGeminiClient', () => {
  it('bỏ phần "thought", đếm token theo mảnh cuối', async () => {
    const thought = {
      candidates: [{ content: { role: 'model', parts: [{ text: 'suy nghĩ…', thought: true }] } }],
    } as GenerateContentResponse
    const last = chunk(':"Minh"}', {
      usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 4, thoughtsTokenCount: 6 },
    } as Partial<GenerateContentResponse>)
    const lastWithStop = {
      ...last,
      candidates: [{ ...last.candidates?.[0], finishReason: FinishReason.STOP }],
    } as GenerateContentResponse
    const sdk = fakeSdk([thought, chunk('{"name"'), lastWithStop])
    const client = createGeminiClient({ apiKey: 'test', sdk: sdk })
    const deltas: string[] = []
    const response = await client.complete(request({ onText: (delta) => deltas.push(delta) }))
    expect(deltas).toEqual(['{"name"', ':"Minh"}'])
    expect(response).toEqual({ text: '{"name":"Minh"}', inputTokens: 12, outputTokens: 10 })
  })

  it('dừng vì MAX_TOKENS → invalid_output', async () => {
    const cut = {
      candidates: [
        {
          content: { role: 'model', parts: [{ text: '{"na' }] },
          finishReason: FinishReason.MAX_TOKENS,
        },
      ],
    } as GenerateContentResponse
    const client = createGeminiClient({ apiKey: 'test', sdk: fakeSdk([cut]) })
    await expect(client.complete(request())).rejects.toMatchObject({ code: 'invalid_output' })
  })
})
