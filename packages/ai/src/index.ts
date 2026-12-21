/**
 * Lớp AI (docs/02 §7): `createAiProvider(env)` chọn Claude, Gemini hoặc mock theo `resolveAiMode`.
 * Mọi provider cùng thỏa interface `AiProvider`; kết quả luôn được kiểm tra bằng schema của packages/shared.
 */
import type { MockData } from '@dvs/mock-data'
import { resolveAiMode } from './mode'
import { createClaudeClient } from './providers/claude'
import { createGeminiClient } from './providers/gemini'
import type { LlmClient } from './providers/llm'
import { createMockProvider } from './providers/mock'
import { createRemoteProvider } from './providers/remote'
import { type AiEnv, AiError, type AiProvider } from './types'

export { findUnsupportedNumbers, formatPercent, formatVietnamDate } from './facts'
export { type AiModeInput, resolveAiMode } from './mode'
export * from './prompts'
export { createClaudeClient, mapClaudeError } from './providers/claude'
export { createGeminiClient, mapGeminiError, sanitizeGeminiSchema } from './providers/gemini'
export type { LlmClient, LlmFile, LlmRequest, LlmResponse } from './providers/llm'
export { createMockProvider, type MockProviderOptions } from './providers/mock'
export { createRemoteProvider, type RemoteProviderOptions } from './providers/remote'
export * from './types'

export interface AiProviderDeps {
  /** Thay client của nhà cung cấp (dùng trong test). */
  client?: LlmClient
  /** Dữ liệu mẫu cho chế độ mock. */
  mockData?: MockData
  now?: () => number
}

function requireKey(key: string | undefined): string {
  if (key === undefined) throw new AiError('auth')
  return key
}

export function createAiProvider(env: AiEnv, deps: AiProviderDeps = {}): AiProvider {
  const mode = resolveAiMode(env)
  if (mode === 'claude') {
    return createRemoteProvider({
      client: deps.client ?? createClaudeClient({ apiKey: requireKey(env.anthropicApiKey) }),
      model: env.claudeModel,
      fastModel: env.claudeModelFast,
    })
  }
  if (mode === 'gemini') {
    return createRemoteProvider({
      client: deps.client ?? createGeminiClient({ apiKey: requireKey(env.geminiApiKey) }),
      model: env.geminiModel,
      fastModel: env.geminiModelFast,
    })
  }
  return createMockProvider({
    latencyMs: env.mockLatencyMs,
    ...(deps.mockData ? { data: deps.mockData } : {}),
    ...(deps.now ? { now: deps.now } : {}),
  })
}
