/**
 * Claude qua `@anthropic-ai/sdk` (1.24): structured output GA của Messages API
 * (`output_config.format = { type: 'json_schema', schema }`, schema đã qua `transformJSONSchema`
 * của SDK), stream bằng `messages.stream()` để đếm câu đã xong. Soạn kỹ → `thinking: adaptive`.
 * Key chỉ nằm trong client; không bao giờ đưa vào thông báo lỗi hay log.
 */
import Anthropic, { APIConnectionError, APIError, APIUserAbortError } from '@anthropic-ai/sdk'
import { transformJSONSchema } from '@anthropic-ai/sdk/lib/transform-json-schema'
import type {
  ContentBlockParam,
  Message,
  MessageStreamParams,
} from '@anthropic-ai/sdk/resources/messages/messages'
import { AiError, isAiError } from '../types'
import type { LlmClient, LlmFile, LlmRequest, LlmResponse } from './llm'

const HTTP_PAYMENT_REQUIRED = 402
const HTTP_UNAUTHORIZED = 401
const HTTP_FORBIDDEN = 403
const HTTP_CONTENT_TOO_LARGE = 413
const HTTP_TOO_MANY_REQUESTS = 429
const HTTP_SERVER_ERROR = 500
const ATTACHMENT_ERROR_CODE = /^(image|media|document|pdf)_/

function fileBlock(file: LlmFile): ContentBlockParam {
  if (file.kind === 'image') {
    return {
      type: 'image',
      source: { type: 'base64', media_type: file.mediaType, data: file.dataBase64 },
    }
  }
  return {
    type: 'document',
    title: file.name,
    source: { type: 'base64', media_type: 'application/pdf', data: file.dataBase64 },
  }
}

export function buildClaudeParams(request: LlmRequest): MessageStreamParams {
  return {
    model: request.model,
    max_tokens: request.maxOutputTokens,
    system: request.system,
    messages: [
      {
        role: 'user',
        content: [...request.files.map(fileBlock), { type: 'text', text: request.user }],
      },
    ],
    output_config: { format: { type: 'json_schema', schema: transformJSONSchema(request.schema) } },
    ...(request.deep ? { thinking: { type: 'adaptive' } } : {}),
  }
}

/** Đổi lỗi của SDK thành `AiError`; `detail` chỉ chứa mã/trạng thái, không chứa key. */
export function mapClaudeError(error: unknown, hasFiles: boolean): AiError {
  if (isAiError(error)) return error
  if (error instanceof APIUserAbortError) return new AiError('aborted', { cause: error })
  if (error instanceof APIConnectionError) {
    return new AiError('network', { detail: error.message, cause: error })
  }
  if (error instanceof APIError) {
    const detail =
      `Claude ${error.status ?? '?'} ${error.type ?? ''} ${error.errorCode ?? ''}`.trim()
    const status = error.status ?? 0
    if (status === HTTP_UNAUTHORIZED || status === HTTP_FORBIDDEN) {
      return new AiError('auth', { detail, cause: error })
    }
    if (status === HTTP_TOO_MANY_REQUESTS || status === HTTP_PAYMENT_REQUIRED) {
      return new AiError('rate_limited', { detail, cause: error })
    }
    const attachmentCode = error.errorCode !== null && ATTACHMENT_ERROR_CODE.test(error.errorCode)
    if (status === HTTP_CONTENT_TOO_LARGE || (hasFiles && attachmentCode)) {
      return new AiError('attachment', { detail, cause: error })
    }
    if (status >= HTTP_SERVER_ERROR) return new AiError('network', { detail, cause: error })
    return new AiError('unknown', { detail, cause: error })
  }
  const detail = error instanceof Error ? error.message : String(error)
  return new AiError('unknown', { detail, cause: error })
}

/** Văn bản kết quả và token từ tin nhắn cuối; dừng bất thường → `invalid_output`. */
export function readClaudeMessage(message: Message): LlmResponse {
  const usage = message.usage
  const inputTokens =
    usage.input_tokens +
    (usage.cache_creation_input_tokens ?? 0) +
    (usage.cache_read_input_tokens ?? 0)
  const tokens = { inputTokens, outputTokens: usage.output_tokens, calls: 1 }
  const reason = message.stop_reason
  if (reason === 'refusal' || reason === 'max_tokens' || reason === 'schema_enforcement_failed') {
    throw new AiError('invalid_output', { detail: `Claude dừng: ${reason}`, usage: tokens })
  }
  const text = message.content
    .flatMap((block) => (block.type === 'text' ? [block.text] : []))
    .join('')
  return { text, inputTokens, outputTokens: usage.output_tokens }
}

/** Phần của SDK mà provider dùng: `messages.stream()`; test thay bằng bản giả. */
export interface ClaudeStreamApi {
  messages: {
    stream(
      params: MessageStreamParams,
      options: { signal?: AbortSignal | undefined },
    ): {
      on(event: 'text', listener: (delta: string) => void): unknown
      finalMessage(): Promise<Message>
    }
  }
}

export interface ClaudeClientOptions {
  apiKey: string
  /** Thay client của SDK (dùng trong test). */
  sdk?: ClaudeStreamApi
}

export function createClaudeClient(options: ClaudeClientOptions): LlmClient {
  const sdk: ClaudeStreamApi = options.sdk ?? new Anthropic({ apiKey: options.apiKey })
  return {
    mode: 'claude',
    async complete(request) {
      try {
        const stream = sdk.messages.stream(buildClaudeParams(request), { signal: request.signal })
        const onText = request.onText
        if (onText) stream.on('text', (delta) => onText(delta))
        return readClaudeMessage(await stream.finalMessage())
      } catch (error) {
        if (request.signal?.aborted) throw new AiError('aborted', { cause: error })
        throw mapClaudeError(error, request.files.length > 0)
      }
    },
  }
}
