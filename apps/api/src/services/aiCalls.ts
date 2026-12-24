/** Mọi lượt gọi AI đi qua đây: giới hạn theo giờ (R7) và ghi `ai_usage`, kể cả khi gọi lỗi. */
import { randomUUID } from 'node:crypto'
import { AiError, type AiProvider, type AiResult, isAiError, type TokenUsage } from '@dvs/ai'
import { and, eq, gt } from 'drizzle-orm'
import type { Db } from '../db/client'
import { aiUsage, user } from '../db/schema'

const HOUR_MS = 60 * 60 * 1000

export type AiCallKind = 'generate' | 'verify' | 'analyze' | 'report' | 'photo-grade' | 'figure'

export interface UsageSnapshot {
  /** `null` = tài khoản không bị giới hạn. */
  limit: number | null
  used: number
  remaining: number | null
  /** Lúc lượt cũ nhất trong giờ qua hết hiệu lực; `null` nếu chưa dùng lượt nào. */
  resetAt: number | null
  inputTokens: number
  outputTokens: number
}

export interface AiCalls {
  readonly provider: AiProvider
  /** Gọi AI cho một gia sư; ném `AiError('rate_limited')` khi hết lượt trong giờ. */
  run<R extends AiResult<unknown>>(
    tutorId: string,
    kind: AiCallKind,
    task: (provider: AiProvider) => Promise<R>,
  ): Promise<R>
  usage(tutorId: string): Promise<UsageSnapshot>
}

export function createAiCalls(
  db: Db,
  provider: AiProvider,
  limit: number,
  unlimitedEmails: readonly string[] = [],
): AiCalls {
  /** Giới hạn của một gia sư; `null` nếu email nằm trong danh sách không giới hạn. */
  async function limitOf(tutorId: string): Promise<number | null> {
    if (unlimitedEmails.length === 0) return limit
    const [row] = await db.select({ email: user.email }).from(user).where(eq(user.id, tutorId))
    return row && unlimitedEmails.includes(row.email.toLowerCase()) ? null : limit
  }

  /** Lượt đang chạy của từng gia sư: chưa có trong CSDL nhưng phải tính, nếu không gọi song song sẽ lách được giới hạn. */
  const running = new Map<string, number>()
  const adjust = (tutorId: string, delta: number) => {
    const next = (running.get(tutorId) ?? 0) + delta
    if (next > 0) running.set(tutorId, next)
    else running.delete(tutorId)
  }

  const lastHour = (tutorId: string) =>
    db
      .select()
      .from(aiUsage)
      .where(and(eq(aiUsage.tutorId, tutorId), gt(aiUsage.createdAt, Date.now() - HOUR_MS)))

  async function record(tutorId: string, kind: AiCallKind, model: string, tokens: TokenUsage) {
    await db.insert(aiUsage).values({
      id: randomUUID(),
      tutorId,
      kind,
      provider: provider.mode,
      model,
      inputTokens: tokens.inputTokens,
      outputTokens: tokens.outputTokens,
      createdAt: Date.now(),
    })
  }

  return {
    provider,
    async run(tutorId, kind, task) {
      adjust(tutorId, 1)
      try {
        const max = await limitOf(tutorId)
        if (max !== null) {
          const used = (await lastHour(tutorId)).length
          if (used + (running.get(tutorId) ?? 0) > max) throw new AiError('rate_limited')
        }
        try {
          const result = await task(provider)
          await record(tutorId, kind, result.usage.model, result.usage)
          return result
        } catch (error) {
          // Lượt lỗi hoặc bị hủy vẫn tốn tiền nếu đã tới nhà cung cấp.
          if (isAiError(error) && error.usage && error.usage.calls > 0) {
            await record(tutorId, kind, provider.model, error.usage)
          }
          throw error
        }
      } finally {
        adjust(tutorId, -1)
      }
    },
    async usage(tutorId) {
      const [rows, max] = await Promise.all([lastHour(tutorId), limitOf(tutorId)])
      const sum = (pick: (row: (typeof rows)[number]) => number) =>
        rows.reduce((total, row) => total + pick(row), 0)
      return {
        limit: max,
        used: rows.length,
        remaining: max === null ? null : Math.max(0, max - rows.length),
        resetAt: rows.length > 0 ? Math.min(...rows.map((row) => row.createdAt)) + HOUR_MS : null,
        inputTokens: sum((row) => row.inputTokens),
        outputTokens: sum((row) => row.outputTokens),
      }
    },
  }
}
