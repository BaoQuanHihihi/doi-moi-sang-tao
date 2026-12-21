/**
 * `AiProvider` dùng một mô hình thật (Claude hoặc Gemini qua `LlmClient`): câu lệnh, schema dây,
 * kiểm tra kết quả và thử lại giống nhau cho cả hai nhà cung cấp.
 */
import {
  AnalyzeInputSchema,
  FigureInputSchema,
  FigureOutputSchema,
  GenerateExamInputSchema,
  type JsonSchema,
  type ParentMessageOutput,
  ParentMessageOutputSchema,
  PhotoGradeInputSchema,
  type PhotoGradeItem,
  PhotoGradeOutputSchema,
  type ReportInput,
  ReportInputSchema,
  SolveInputSchema,
  type SolveOutput,
  SolveOutputSchema,
} from '@dvs/shared'
import { generateExamWithAi } from '../exam-pipeline'
import { findUnsupportedNumbers } from '../facts'
import { parseInput } from '../input'
import {
  analyzePrompt,
  drawFigurePrompt,
  type Prompt,
  parentMessageLimit,
  parentMessagePrompt,
  photoGradePrompt,
  solvePrompt,
} from '../prompts'
import { callStructured, type ParseOutcome, parseWith } from '../retry'
import type { AiProvider, AiResult } from '../types'
import {
  AnalysisWireSchema,
  analysisFromWire,
  analysisJsonSchema,
  figureJsonSchema,
  parentMessageJsonSchema,
  photoGradeJsonSchema,
  solveJsonSchema,
} from '../wire'
import type { LlmClient, LlmFile } from './llm'

const SOLVE_BASE_TOKENS = 1000
const SOLVE_TOKENS_PER_QUESTION = 400
const ANALYZE_TOKENS = 4000
const PARENT_MESSAGE_TOKENS = 2000
const PHOTO_BASE_TOKENS = 1500
const PHOTO_TOKENS_PER_QUESTION = 600
const FIGURE_TOKENS = 6000
/** Độ tin cậy của câu mà AI quên trả kết quả khi chấm ảnh. */
const MISSING_ITEM_CONFIDENCE = 0

export interface RemoteProviderOptions {
  client: LlmClient
  model: string
  fastModel: string
}

interface TaskCall<T> {
  model: string
  prompt: Prompt
  schema: JsonSchema
  maxOutputTokens: number
  parse: (data: unknown) => ParseOutcome<T>
  files?: readonly LlmFile[]
  signal?: AbortSignal | undefined
}

/** Giữ câu trả lời của mã câu có trong đề, mỗi mã một lần. */
function keepKnown<T extends { questionId: string }>(
  items: readonly T[],
  ids: ReadonlySet<string>,
) {
  const seen = new Set<string>()
  return items.filter((item) => {
    if (!ids.has(item.questionId) || seen.has(item.questionId)) return false
    seen.add(item.questionId)
    return true
  })
}

/** Tin nhắn phụ huynh: đúng schema, không quá độ dài, không có con số ngoài ReportSummary (F10). */
function parseParentMessage(input: ReportInput) {
  const base = parseWith(ParentMessageOutputSchema)
  const limit = parentMessageLimit(input.length)
  return (data: unknown): ParseOutcome<ParentMessageOutput> => {
    const outcome = base(data)
    if (!outcome.ok) return outcome
    const issues: string[] = []
    if (outcome.value.message.length > limit) {
      issues.push(`message dài ${outcome.value.message.length} ký tự, tối đa ${limit}`)
    }
    const extra = findUnsupportedNumbers(outcome.value.message, input.summary)
    if (extra.length > 0) {
      issues.push(`message có số liệu không có trong SỐ LIỆU: ${extra.join(', ')}`)
    }
    return issues.length > 0 ? { ok: false, issues } : outcome
  }
}

export function createRemoteProvider(options: RemoteProviderOptions): AiProvider {
  const { client, model, fastModel } = options

  async function run<T>(task: TaskCall<T>): Promise<AiResult<T>> {
    const result = await callStructured({
      client,
      request: {
        model: task.model,
        ...task.prompt,
        files: task.files ?? [],
        schema: task.schema,
        maxOutputTokens: task.maxOutputTokens,
        deep: false,
        signal: task.signal,
      },
      parse: task.parse,
    })
    return {
      output: result.value,
      usage: { provider: client.mode, model: task.model, ...result.tokens },
    }
  }

  return {
    mode: client.mode,
    model,
    fastModel,

    generateExam(request, opts) {
      const input = parseInput(GenerateExamInputSchema, request)
      return generateExamWithAi({ client, model, input, options: opts })
    },

    async solveIndependently(request, opts) {
      const input = parseInput(SolveInputSchema, request)
      const ids = input.questions.map((question) => question.id)
      const result = await run({
        model: fastModel,
        prompt: solvePrompt(input),
        schema: solveJsonSchema(ids),
        maxOutputTokens: SOLVE_BASE_TOKENS + SOLVE_TOKENS_PER_QUESTION * ids.length,
        parse: parseWith(SolveOutputSchema),
        signal: opts?.signal,
      })
      const output: SolveOutput = { answers: keepKnown(result.output.answers, new Set(ids)) }
      return { ...result, output }
    },

    async analyzeResults(request, opts) {
      const input = parseInput(AnalyzeInputSchema, request)
      const ids = input.results.map((item) => item.questionId)
      const result = await run({
        model,
        prompt: analyzePrompt(input),
        schema: analysisJsonSchema(ids),
        maxOutputTokens: ANALYZE_TOKENS,
        parse: parseWith(AnalysisWireSchema),
        signal: opts?.signal,
      })
      return { ...result, output: analysisFromWire(result.output, new Set(ids)) }
    },

    writeParentMessage(request, opts) {
      const input = parseInput(ReportInputSchema, request)
      return run({
        model: fastModel,
        prompt: parentMessagePrompt(input),
        schema: parentMessageJsonSchema(),
        maxOutputTokens: PARENT_MESSAGE_TOKENS,
        parse: parseParentMessage(input),
        signal: opts?.signal,
      })
    },

    async gradeFromPhotos(request, opts) {
      const input = parseInput(PhotoGradeInputSchema, request)
      const ids = input.questions.map((question) => question.id)
      const result = await run({
        model,
        prompt: photoGradePrompt(input),
        schema: photoGradeJsonSchema(ids),
        maxOutputTokens: PHOTO_BASE_TOKENS + PHOTO_TOKENS_PER_QUESTION * ids.length,
        parse: parseWith(PhotoGradeOutputSchema),
        files: input.images.map((image) => ({ kind: 'image' as const, ...image })),
        signal: opts?.signal,
      })
      const known = keepKnown(result.output.items, new Set(ids))
      const byId = new Map(known.map((item) => [item.questionId, item]))
      const items = ids.map(
        (questionId): PhotoGradeItem =>
          byId.get(questionId) ?? {
            questionId,
            status: 'skipped',
            reason: 'AI chưa đọc được bài làm của câu này',
            confidence: MISSING_ITEM_CONFIDENCE,
          },
      )
      return { ...result, output: { items } }
    },

    drawFigure(request, opts) {
      const input = parseInput(FigureInputSchema, request)
      return run({
        model,
        prompt: drawFigurePrompt(input),
        schema: figureJsonSchema(),
        maxOutputTokens: FIGURE_TOKENS,
        parse: parseWith(FigureOutputSchema),
        signal: opts?.signal,
      })
    },
  }
}
