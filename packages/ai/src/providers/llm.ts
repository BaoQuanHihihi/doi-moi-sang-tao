/**
 * Giao diện tối thiểu của một nhà cung cấp mô hình ngôn ngữ (Claude, Gemini): một lượt gọi
 * structured output, stream văn bản để báo tiến độ, trả về văn bản JSON và số token.
 * Phần nghiệp vụ (câu lệnh, kiểm tra, thử lại) nằm ở `remote.ts` và `retry.ts`, dùng chung cho cả hai.
 */
import type { ImageMediaType, JsonSchema } from '@dvs/shared'

export type LlmFile =
  | { kind: 'image'; mediaType: ImageMediaType; dataBase64: string }
  | { kind: 'pdf'; name: string; dataBase64: string }

export interface LlmRequest {
  model: string
  system: string
  user: string
  /** Ảnh, PDF gửi kèm (văn bản trích từ Word đã nằm trong `user`). */
  files: readonly LlmFile[]
  /** JSON Schema của kết quả (structured output). */
  schema: JsonSchema
  maxOutputTokens: number
  /** Cho mô hình suy nghĩ sâu (soạn kỹ). */
  deep: boolean
  signal?: AbortSignal | undefined
  /** Nhận từng mảnh văn bản của kết quả khi đang stream. */
  onText?: ((delta: string) => void) | undefined
}

export interface LlmResponse {
  /** Văn bản JSON của kết quả (chưa kiểm tra). */
  text: string
  inputTokens: number
  outputTokens: number
}

export interface LlmClient {
  readonly mode: 'claude' | 'gemini'
  /** Lỗi luôn được đổi thành `AiError`. */
  complete(request: LlmRequest): Promise<LlmResponse>
}
