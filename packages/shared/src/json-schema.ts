import { z } from 'zod'

/** JSON Schema dạng đối tượng thuần, sẵn sàng gửi cho nhà cung cấp AI. */
export type JsonSchema = Record<string, unknown>

export type JsonSchemaTarget = 'draft-2020-12' | 'draft-07' | 'openapi-3.0'

export interface ToJsonSchemaOptions {
  /** Phiên bản đích; mặc định `draft-2020-12`. `openapi-3.0` cho API kiểu `responseSchema` cũ. */
  target?: JsonSchemaTarget
}

/**
 * Chuyển schema Zod sang JSON Schema để làm structured output cho Claude/Gemini.
 * - Dùng kiểu đầu ra (`io: 'output'`) nên mọi object có `additionalProperties: false`.
 * - Kiểu không biểu diễn được sẽ ném lỗi ngay (tránh âm thầm nới lỏng ràng buộc).
 * - Bỏ khóa `$schema` vì một số API từ chối khóa lạ.
 * Các ràng buộc chéo (refine) không nằm trong JSON Schema: luôn `schema.parse()` lại kết quả (R8).
 */
export function toJsonSchema(schema: z.ZodType, options: ToJsonSchemaOptions = {}): JsonSchema {
  const { $schema: _dialect, ...json } = z.toJSONSchema(schema, {
    target: options.target ?? 'draft-2020-12',
    io: 'output',
    unrepresentable: 'throw',
    reused: 'inline',
  })
  return json
}
