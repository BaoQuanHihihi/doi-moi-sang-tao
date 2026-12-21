/**
 * Chọn chế độ AI (docs/02 §3). Tách riêng (subpath `@dvs/ai/mode`) để apps/api đọc env
 * mà không phải nạp SDK của các nhà cung cấp.
 */
import { type AiMode, AiModeSchema } from '@dvs/shared'

/** Phần cấu hình mà việc chọn chế độ AI cần đọc. */
export interface AiModeInput {
  aiForceMock: boolean
  anthropicApiKey?: string | undefined
  geminiApiKey?: string | undefined
  aiProvider?: 'claude' | 'gemini' | undefined
}

/**
 * Ép mock → mock; có cả hai key → AI_PROVIDER (mặc định claude); có một key → nhà cung cấp đó;
 * không có key nào → mock.
 */
export function resolveAiMode(env: AiModeInput): AiMode {
  if (env.aiForceMock) return 'mock'
  const hasClaude = env.anthropicApiKey !== undefined
  const hasGemini = env.geminiApiKey !== undefined
  if (hasClaude && hasGemini) return AiModeSchema.parse(env.aiProvider ?? 'claude')
  if (hasClaude) return 'claude'
  if (hasGemini) return 'gemini'
  return 'mock'
}
