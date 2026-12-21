/**
 * Hợp đồng của lớp AI (docs/02 §7): interface `AiProvider`, cấu hình `AiEnv`, kết quả kèm số token
 * và lỗi chuẩn `AiError` (mã lỗi ↔ thông báo tiếng Việt ở docs/01 §6).
 */
import {
  AI_ERROR_MESSAGES,
  type AiErrorCode,
  type AiMode,
  type AnalysisOutput,
  type AnalyzeInputSchema,
  type FigureInputSchema,
  type FigureOutput,
  type GeneratedExam,
  type GenerateExamInputSchema,
  type ParentMessageOutput,
  type PhotoGradeInputSchema,
  type PhotoGradeOutput,
  type ReportInputSchema,
  type SolveInputSchema,
  type SolveOutput,
} from '@dvs/shared'
import type { z } from 'zod'

/** Phần cấu hình môi trường mà lớp AI cần; `Env` của apps/api thỏa interface này. */
export interface AiEnv {
  aiForceMock: boolean
  anthropicApiKey?: string | undefined
  geminiApiKey?: string | undefined
  aiProvider?: 'claude' | 'gemini' | undefined
  claudeModel: string
  claudeModelFast: string
  geminiModel: string
  geminiModelFast: string
  /** Độ trễ giả lập của mock khi soạn đề, chia đều cho từng câu. */
  mockLatencyMs: number
}

export interface AiCallOptions {
  signal?: AbortSignal | undefined
}

export interface GenerateExamOptions extends AiCallOptions {
  /** Soạn kỹ: cho mô hình suy nghĩ sâu hơn (chậm hơn, tốn token hơn). */
  deep: boolean
  /** Tiến độ thật: số câu đã hoàn chỉnh / tổng số câu yêu cầu. */
  onProgress?: ((done: number, total: number) => void) | undefined
}

/** Lượt dùng AI của một thao tác, để API ghi bảng `ai_usage` (mock ghi 0 token). */
export interface AiUsage {
  provider: AiMode
  /** Model đã gọi (model cuối cùng nếu có nhiều lượt). */
  model: string
  inputTokens: number
  outputTokens: number
  /** Số lần gọi nhà cung cấp (kể cả lần thử lại, lần xin bổ sung câu). */
  calls: number
}

export interface AiResult<T> {
  output: T
  usage: AiUsage
}

export interface GenerateExamResult extends AiResult<GeneratedExam> {
  /** Số câu thừa so với cơ cấu đã bị cắt bớt (F03: thông báo cho gia sư). */
  trimmed: number
  /** Số câu vẫn còn thiếu sau khi đã xin bổ sung (hoặc kho mẫu không đủ câu). */
  missing: number
}

/** Kiểu đầu vào (trước khi áp giá trị mặc định của schema). */
export type GenerateExamRequest = z.input<typeof GenerateExamInputSchema>
export type SolveRequest = z.input<typeof SolveInputSchema>
export type AnalyzeRequest = z.input<typeof AnalyzeInputSchema>
export type ReportRequest = z.input<typeof ReportInputSchema>
export type PhotoGradeRequest = z.input<typeof PhotoGradeInputSchema>
export type FigureRequest = z.input<typeof FigureInputSchema>

export interface AiProvider {
  readonly mode: AiMode
  /** Model chính: soạn đề, phân tích, chấm ảnh, vẽ hình. */
  readonly model: string
  /** Model nhanh: kiểm tra chéo, tin nhắn phụ huynh. */
  readonly fastModel: string
  generateExam(input: GenerateExamRequest, opts: GenerateExamOptions): Promise<GenerateExamResult>
  /** F06: giải độc lập (không kèm đáp án). */
  solveIndependently(input: SolveRequest, opts?: AiCallOptions): Promise<AiResult<SolveOutput>>
  /** F08: phân tích lỗi sau khi chấm. */
  analyzeResults(input: AnalyzeRequest, opts?: AiCallOptions): Promise<AiResult<AnalysisOutput>>
  /** F10: viết lại số liệu tổng hợp thành tin nhắn; không được thêm số liệu. */
  writeParentMessage(
    input: ReportRequest,
    opts?: AiCallOptions,
  ): Promise<AiResult<ParentMessageOutput>>
  /** F14: đề xuất chấm từ ảnh bài làm; gia sư duyệt trước khi lưu. */
  gradeFromPhotos(
    input: PhotoGradeRequest,
    opts?: AiCallOptions,
  ): Promise<AiResult<PhotoGradeOutput>>
  /** P2: hình minh họa SVG (server làm sạch trước khi lưu). */
  drawFigure?(input: FigureRequest, opts?: AiCallOptions): Promise<AiResult<FigureOutput>>
}

/** Số token đã dùng (cộng dồn qua các lượt gọi). */
export interface TokenUsage {
  inputTokens: number
  outputTokens: number
  calls: number
}

export const NO_TOKENS: TokenUsage = Object.freeze({ inputTokens: 0, outputTokens: 0, calls: 0 })

export function addTokens(a: TokenUsage, b: TokenUsage): TokenUsage {
  return {
    inputTokens: a.inputTokens + b.inputTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    calls: a.calls + b.calls,
  }
}

export interface AiErrorOptions {
  /** Thông báo tiếng Việt thay cho thông báo chuẩn của mã lỗi. */
  message?: string | undefined
  /** Chi tiết kỹ thuật cho log máy chủ (không bao giờ chứa key). */
  detail?: string | undefined
  /** Token đã tiêu trước khi lỗi (để vẫn ghi `ai_usage`). */
  usage?: TokenUsage | undefined
  cause?: unknown
}

/**
 * Lỗi chuẩn của lớp AI. `message` là câu tiếng Việt hiển thị được cho gia sư (docs/01 §6);
 * `detail` chỉ để ghi log.
 */
export class AiError extends Error {
  readonly code: AiErrorCode
  readonly detail: string | undefined
  readonly usage: TokenUsage | undefined

  constructor(code: AiErrorCode, options: AiErrorOptions = {}) {
    super(options.message ?? AI_ERROR_MESSAGES[code], { cause: options.cause })
    this.name = 'AiError'
    this.code = code
    this.detail = options.detail
    this.usage = options.usage
  }
}

export function isAiError(error: unknown): error is AiError {
  return error instanceof AiError
}

/** Ném `AiError('aborted')` nếu yêu cầu đã bị hủy. */
export function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted) throw new AiError('aborted')
}
