/**
 * Gemini qua `@google/genai` (3.12, KHÔNG dùng `@google/generative-ai`): JSON mode với
 * `responseMimeType: 'application/json'` + `responseJsonSchema` (JSON Schema, chỉ một tập con từ khóa
 * nên schema được lọc trước), stream bằng `models.generateContentStream()`. Soạn kỹ → thinkingLevel HIGH.
 * Key chỉ nằm trong client; không bao giờ đưa vào thông báo lỗi hay log.
 */

import type { JsonSchema } from '@dvs/shared'
import {
  ApiError,
  FinishReason,
  type GenerateContentParameters,
  type GenerateContentResponse,
  GoogleGenAI,
  type Part,
  ThinkingLevel,
} from '@google/genai'
import { AiError, isAiError } from '../types'
import type { LlmClient, LlmFile, LlmRequest, LlmResponse } from './llm'

const HTTP_BAD_REQUEST = 400
const HTTP_UNAUTHORIZED = 401
const HTTP_FORBIDDEN = 403
const HTTP_CONTENT_TOO_LARGE = 413
const HTTP_TOO_MANY_REQUESTS = 429
const HTTP_SERVER_ERROR = 500
const API_KEY_MESSAGE = /api[ _-]?key/i
const ATTACHMENT_MESSAGE = /image|inline|mime|document|pdf|file|payload/i

/** Từ khóa JSON Schema mà `responseJsonSchema` của Gemini chấp nhận. */
const GEMINI_SCHEMA_KEYS = new Set([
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
])

function sanitizeValue(key: string, value: unknown): unknown {
  if (key === 'properties' || key === '$defs') {
    const entries = Object.entries(value as Record<string, unknown>)
    return Object.fromEntries(entries.map(([name, child]) => [name, sanitizeGeminiSchema(child)]))
  }
  if (key === 'anyOf' || key === 'oneOf' || key === 'prefixItems') {
    return (value as unknown[]).map(sanitizeGeminiSchema)
  }
  if (key === 'items' || (key === 'additionalProperties' && typeof value === 'object')) {
    return sanitizeGeminiSchema(value)
  }
  return value
}

/**
 * Lọc schema về tập từ khóa Gemini hỗ trợ (`const` → `enum`), thêm `propertyOrdering` để giữ thứ tự
 * trường. Ràng buộc bị bỏ (độ dài chuỗi, mẫu…) vẫn được Zod kiểm tra lại sau khi nhận kết quả.
 */
export function sanitizeGeminiSchema(schema: unknown): unknown {
  if (typeof schema !== 'object' || schema === null || Array.isArray(schema)) return schema
  const source = schema as JsonSchema
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(source)) {
    if (key === 'const') result.enum = [value]
    else if (GEMINI_SCHEMA_KEYS.has(key)) result[key] = sanitizeValue(key, value)
  }
  if (typeof source.properties === 'object' && source.properties !== null) {
    result.propertyOrdering = Object.keys(source.properties)
  }
  return result
}

function filePart(file: LlmFile): Part {
  const mimeType = file.kind === 'image' ? file.mediaType : 'application/pdf'
  return { inlineData: { mimeType, data: file.dataBase64 } }
}

export function buildGeminiParams(request: LlmRequest): GenerateContentParameters {
  return {
    model: request.model,
    contents: [{ role: 'user', parts: [...request.files.map(filePart), { text: request.user }] }],
    config: {
      systemInstruction: request.system,
      responseMimeType: 'application/json',
      responseJsonSchema: sanitizeGeminiSchema(request.schema),
      maxOutputTokens: request.maxOutputTokens,
      ...(request.signal ? { abortSignal: request.signal } : {}),
      ...(request.deep ? { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } } : {}),
    },
  }
}

/** Đổi lỗi của SDK thành `AiError`; `detail` chỉ chứa trạng thái, không chứa key. */
export function mapGeminiError(error: unknown, hasFiles: boolean): AiError {
  if (isAiError(error)) return error
  if (error instanceof Error && error.name === 'AbortError') {
    return new AiError('aborted', { cause: error })
  }
  if (error instanceof ApiError) {
    const status = error.status
    const detail = `Gemini ${status}`
    const keyProblem = status === HTTP_BAD_REQUEST && API_KEY_MESSAGE.test(error.message)
    if (status === HTTP_UNAUTHORIZED || status === HTTP_FORBIDDEN || keyProblem) {
      return new AiError('auth', { detail, cause: error })
    }
    if (status === HTTP_TOO_MANY_REQUESTS)
      return new AiError('rate_limited', { detail, cause: error })
    const attachmentProblem =
      hasFiles && status === HTTP_BAD_REQUEST && ATTACHMENT_MESSAGE.test(error.message)
    if (status === HTTP_CONTENT_TOO_LARGE || attachmentProblem) {
      return new AiError('attachment', { detail, cause: error })
    }
    if (status >= HTTP_SERVER_ERROR) return new AiError('network', { detail, cause: error })
    return new AiError('unknown', { detail, cause: error })
  }
  if (error instanceof TypeError)
    return new AiError('network', { detail: error.message, cause: error })
  const detail = error instanceof Error ? error.message : String(error)
  return new AiError('unknown', { detail, cause: error })
}

interface StreamState {
  text: string
  inputTokens: number
  outputTokens: number
  finishReason: FinishReason | undefined
  blockReason: string | undefined
}

/** Gộp một mảnh stream: chỉ lấy phần trả lời (bỏ "thought"), số token lấy theo mảnh mới nhất. */
export function mergeGeminiChunk(state: StreamState, chunk: GenerateContentResponse) {
  const candidate = chunk.candidates?.[0]
  const delta = (candidate?.content?.parts ?? [])
    .flatMap((part) => (part.thought || typeof part.text !== 'string' ? [] : [part.text]))
    .join('')
  const usage = chunk.usageMetadata
  const next: StreamState = {
    text: state.text + delta,
    inputTokens: usage?.promptTokenCount ?? state.inputTokens,
    outputTokens: usage
      ? (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0)
      : state.outputTokens,
    finishReason: candidate?.finishReason ?? state.finishReason,
    blockReason: chunk.promptFeedback?.blockReason ?? state.blockReason,
  }
  return { state: next, delta }
}

function finish(state: StreamState): LlmResponse {
  const tokens = { inputTokens: state.inputTokens, outputTokens: state.outputTokens, calls: 1 }
  if (state.blockReason) {
    throw new AiError('invalid_output', {
      detail: `Gemini chặn: ${state.blockReason}`,
      usage: tokens,
    })
  }
  const reason = state.finishReason
  if (reason !== undefined && reason !== FinishReason.STOP) {
    throw new AiError('invalid_output', { detail: `Gemini dừng: ${reason}`, usage: tokens })
  }
  return { text: state.text, inputTokens: state.inputTokens, outputTokens: state.outputTokens }
}

/** Phần của SDK mà provider dùng: `models.generateContentStream()`; test thay bằng bản giả. */
export interface GeminiStreamApi {
  models: {
    generateContentStream(
      params: GenerateContentParameters,
    ): Promise<AsyncGenerator<GenerateContentResponse>>
  }
}

export interface GeminiClientOptions {
  apiKey: string
  /** Thay client của SDK (dùng trong test). */
  sdk?: GeminiStreamApi
}

export function createGeminiClient(options: GeminiClientOptions): LlmClient {
  const sdk: GeminiStreamApi = options.sdk ?? new GoogleGenAI({ apiKey: options.apiKey })
  return {
    mode: 'gemini',
    async complete(request) {
      let state: StreamState = {
        text: '',
        inputTokens: 0,
        outputTokens: 0,
        finishReason: undefined,
        blockReason: undefined,
      }
      try {
        const stream = await sdk.models.generateContentStream(buildGeminiParams(request))
        for await (const chunk of stream) {
          const merged = mergeGeminiChunk(state, chunk)
          state = merged.state
          if (merged.delta) request.onText?.(merged.delta)
        }
        return finish(state)
      } catch (error) {
        if (request.signal?.aborted) throw new AiError('aborted', { cause: error })
        throw mapGeminiError(error, request.files.length > 0)
      }
    },
  }
}
