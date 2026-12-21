/**
 * Schema "dây" gửi cho nhà cung cấp AI (structured output). Xuất phát từ schema chuẩn của
 * packages/shared rồi siết thêm theo từng yêu cầu: `skillId`/`questionId` thành `enum`,
 * bỏ trường AI không được điền (`sourceId`), và đổi `items: Record<…>` của phân tích thành mảng
 * vì structured output ép `additionalProperties: false` cho mọi object.
 * Kết quả vẫn luôn được `parse` lại bằng schema chuẩn (R8).
 */
import {
  type AnalysisOutput,
  AnalysisOutputSchema,
  FigureOutputSchema,
  GeneratedExamSchema,
  IdSchema,
  type JsonSchema,
  ParentMessageOutputSchema,
  PhotoGradeOutputSchema,
  type QuestionType,
  SolveOutputSchema,
  toJsonSchema,
} from '@dvs/shared'
import { z } from 'zod'

type Patch = (schema: JsonSchema) => JsonSchema

function asSchema(value: unknown, where: string): JsonSchema {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`JSON Schema không có ${where}.`)
  }
  return value as JsonSchema
}

/** Sửa một thuộc tính của schema object (trả object mới). */
function patchProperty(key: string, patch: Patch): Patch {
  return (schema) => {
    const properties = asSchema(schema.properties, 'properties')
    return {
      ...schema,
      properties: { ...properties, [key]: patch(asSchema(properties[key], key)) },
    }
  }
}

/** Bỏ một thuộc tính (và khỏi `required`). */
function dropProperty(key: string): Patch {
  return (schema) => {
    const { [key]: _dropped, ...properties } = asSchema(schema.properties, 'properties')
    const required = Array.isArray(schema.required)
      ? schema.required.filter((name) => name !== key)
      : schema.required
    return { ...schema, properties, required }
  }
}

/** Sửa schema phần tử của một mảng. */
function patchItems(patch: Patch): Patch {
  return (schema) => ({ ...schema, items: patch(asSchema(schema.items, 'items')) })
}

function enumOf(values: readonly string[], description: string): JsonSchema {
  if (values.length === 0) throw new Error('Danh sách enum rỗng.')
  return { type: 'string', enum: [...new Set(values)], description }
}

function described(description: string): Patch {
  return (schema) => ({ ...schema, description })
}

function pipe(...patches: Patch[]): Patch {
  return (schema) => patches.reduce((current, patch) => patch(current), schema)
}

export interface ExamSchemaOptions {
  /** Mã kỹ năng hợp lệ của đề. */
  skillIds: readonly string[]
  /** Loại câu cần soạn (theo cơ cấu). */
  types: readonly QuestionType[]
  /** `false` khi chỉ xin bổ sung câu (không cần tiêu đề, lý do). */
  withHeader: boolean
}

const questionPatch = (options: ExamSchemaOptions): Patch =>
  pipe(
    dropProperty('sourceId'),
    patchProperty('type', () => enumOf(options.types, 'mcq = trắc nghiệm, essay = tự luận.')),
    patchProperty('skillId', () =>
      enumOf(options.skillIds, 'Mã kỹ năng chính của câu, chọn trong KỸ NĂNG HỢP LỆ.'),
    ),
    patchProperty('target', described('Lỗ hổng cụ thể câu nhắm tới (≤ 15 từ) hoặc null.')),
    patchProperty('choices', described('Chỉ trắc nghiệm: đúng 4 phương án A, B, C, D.')),
    patchProperty('answer', described('Trắc nghiệm: một chữ cái A–D. Tự luận: đáp án cuối ngắn.')),
    patchProperty('solution', described('Lời giải ngắn, tối đa 4 dòng.')),
    patchProperty(
      'distractors',
      described(
        'Chỉ trắc nghiệm: mỗi phương án SAI → errorId của lỗi thường gặp, mô tả ngắn hoặc null.',
      ),
    ),
  )

/** Schema đề (hoặc chỉ danh sách câu khi xin bổ sung). */
export function examJsonSchema(options: ExamSchemaOptions): JsonSchema {
  const base = options.withHeader
    ? GeneratedExamSchema
    : GeneratedExamSchema.pick({ questions: true })
  return patchProperty('questions', patchItems(questionPatch(options)))(toJsonSchema(base))
}

const questionIdPatch = (ids: readonly string[]) =>
  patchProperty('questionId', () => enumOf(ids, 'Mã câu hỏi, đúng như trong đề bài gửi kèm.'))

export function solveJsonSchema(questionIds: readonly string[]): JsonSchema {
  return patchProperty(
    'answers',
    patchItems(questionIdPatch(questionIds)),
  )(toJsonSchema(SolveOutputSchema))
}

/** Phân tích lỗi dạng dây: `items` là mảng `{questionId, note}` thay cho Record. */
export const AnalysisWireSchema = AnalysisOutputSchema.omit({ items: true }).extend({
  items: z.array(
    z.object({
      questionId: IdSchema,
      note: z.string().trim().min(1).max(400),
    }),
  ),
})
export type AnalysisWire = z.infer<typeof AnalysisWireSchema>

export function analysisJsonSchema(questionIds: readonly string[]): JsonSchema {
  return patchProperty(
    'items',
    patchItems(questionIdPatch(questionIds)),
  )(toJsonSchema(AnalysisWireSchema))
}

/** Đổi dạng dây về `AnalysisOutput`; bỏ nhận xét cho mã câu không có trong đề. */
export function analysisFromWire(
  wire: AnalysisWire,
  questionIds: ReadonlySet<string>,
): AnalysisOutput {
  const items = Object.fromEntries(
    wire.items
      .filter((item) => questionIds.has(item.questionId))
      .map((item) => [item.questionId, item.note]),
  )
  return AnalysisOutputSchema.parse({ ...wire, items })
}

export function parentMessageJsonSchema(): JsonSchema {
  return toJsonSchema(ParentMessageOutputSchema)
}

export function photoGradeJsonSchema(questionIds: readonly string[]): JsonSchema {
  return patchProperty(
    'items',
    patchItems(questionIdPatch(questionIds)),
  )(toJsonSchema(PhotoGradeOutputSchema))
}

export function figureJsonSchema(): JsonSchema {
  return toJsonSchema(FigureOutputSchema)
}
