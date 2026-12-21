/**
 * Gọi structured output an toàn (R8): JSON.parse + kiểm tra bằng Zod; sai thì gọi lại 1 lần kèm
 * lời nhắc lỗi định dạng; vẫn sai → `AiError('invalid_output')`. Token của mọi lượt được cộng dồn.
 */
import type { z } from 'zod'
import { formatReminder } from './prompts'
import type { LlmClient, LlmRequest, LlmResponse } from './providers/llm'
import { AiError, addTokens, isAiError, NO_TOKENS, type TokenUsage, throwIfAborted } from './types'

const ZOD_ISSUES_MAX = 8
const FENCE = /^```(?:json)?\s*([\s\S]*?)\s*```$/

export type ParseOutcome<T> = { ok: true; value: T } | { ok: false; issues: string[] }

export interface StructuredCall<T> {
  client: LlmClient
  request: LlmRequest
  /** Kiểm tra dữ liệu đã JSON.parse. */
  parse: (data: unknown) => ParseOutcome<T>
  /** Số lần gọi lại khi kết quả sai (mặc định 1). */
  retries?: number
  /** Gọi trước mỗi lượt (0 = lượt đầu) để lấy hàm nhận stream riêng cho lượt đó. */
  onAttempt?: ((attempt: number) => ((delta: string) => void) | undefined) | undefined
}

export interface StructuredResult<T> {
  value: T
  tokens: TokenUsage
}

/** Danh sách lỗi Zod ngắn gọn, dạng `đường.dẫn: thông báo`. */
export function zodIssues(error: z.ZodError): string[] {
  return error.issues.slice(0, ZOD_ISSUES_MAX).map((issue) => {
    const path = issue.path.map(String).join('.')
    return path ? `${path}: ${issue.message}` : issue.message
  })
}

/** Bộ kiểm tra từ một schema Zod. */
export function parseWith<S extends z.ZodType>(
  schema: S,
): (data: unknown) => ParseOutcome<z.output<S>> {
  return (data) => {
    const parsed = schema.safeParse(data)
    return parsed.success
      ? { ok: true, value: parsed.data }
      : { ok: false, issues: zodIssues(parsed.error) }
  }
}

/** JSON.parse chịu được khối ```json … ``` mà vài mô hình vẫn bọc quanh kết quả. */
export function parseJsonText(text: string): ParseOutcome<unknown> {
  const trimmed = text.trim()
  const body = FENCE.exec(trimmed)?.[1] ?? trimmed
  try {
    return { ok: true, value: JSON.parse(body) }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    return { ok: false, issues: [`không phải JSON hợp lệ (${reason})`] }
  }
}

function tokensOf(response: LlmResponse): TokenUsage {
  return { inputTokens: response.inputTokens, outputTokens: response.outputTokens, calls: 1 }
}

/** Gắn số token đã tiêu vào lỗi để API vẫn ghi `ai_usage`. */
export function withUsage(error: unknown, usage: TokenUsage): AiError {
  if (isAiError(error)) {
    return new AiError(error.code, {
      message: error.message,
      detail: error.detail,
      usage,
      cause: error.cause,
    })
  }
  const detail = error instanceof Error ? error.message : String(error)
  return new AiError('unknown', { detail, usage, cause: error })
}

export async function callStructured<T>(call: StructuredCall<T>): Promise<StructuredResult<T>> {
  const { client, request } = call
  const attempts = 1 + (call.retries ?? 1)
  let tokens = NO_TOKENS
  let issues: string[] = []
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    throwIfAborted(request.signal)
    const user = attempt === 0 ? request.user : `${request.user}\n\n${formatReminder(issues)}`
    const onText = call.onAttempt ? call.onAttempt(attempt) : request.onText
    let response: LlmResponse
    try {
      response = await client.complete({ ...request, user, onText })
    } catch (error) {
      const used = isAiError(error) && error.usage ? error.usage : { ...NO_TOKENS, calls: 1 }
      tokens = addTokens(tokens, used)
      if (!isAiError(error) || error.code !== 'invalid_output') throw withUsage(error, tokens)
      issues = [error.detail ?? 'kết quả không đúng schema']
      continue
    }
    tokens = addTokens(tokens, tokensOf(response))
    const json = parseJsonText(response.text)
    const outcome = json.ok ? call.parse(json.value) : json
    if (outcome.ok) return { value: outcome.value, tokens }
    issues = outcome.issues
  }
  throw new AiError('invalid_output', { detail: issues.join('; '), usage: tokens })
}
