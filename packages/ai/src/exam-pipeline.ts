/**
 * Soạn đề với Claude/Gemini (F03): gọi structured output (thử lại 1 lần nếu sai), loại câu hỏng,
 * khớp đúng cơ cấu (cắt thừa), xin bổ sung câu thiếu tối đa 2 lần, báo tiến độ theo số câu đã xong.
 */
import {
  type GeneratedExam,
  GeneratedExamSchema,
  type GeneratedQuestion,
  type GenerateExamInput,
  type Mix,
  mixTotal,
} from '@dvs/shared'
import { z } from 'zod'
import { checkQuestions, type QuestionScope } from './exam-check'
import { fitToMix } from './mix-fit'
import { createArrayItemCounter } from './progress'
import { fillMissingPrompt, generateExamPrompt } from './prompts'
import { allowedSkills, typesOf } from './prompts/common'
import type { LlmClient, LlmFile, LlmRequest } from './providers/llm'
import { callStructured, type ParseOutcome, withUsage, zodIssues } from './retry'
import {
  AiError,
  addTokens,
  type GenerateExamOptions,
  type GenerateExamResult,
  isAiError,
  NO_TOKENS,
  type TokenUsage,
} from './types'
import { examJsonSchema } from './wire'

/** Số lần tối đa xin bổ sung câu còn thiếu. */
export const MAX_FILL_ROUNDS = 2
const BASE_TOKENS = 2000
const TOKENS_PER_QUESTION = 700
const DEEP_EXTRA_TOKENS = 16_000

export function examTokenBudget(questionCount: number, deep: boolean): number {
  return BASE_TOKENS + TOKENS_PER_QUESTION * questionCount + (deep ? DEEP_EXTRA_TOKENS : 0)
}

/** Ảnh và PDF gửi kèm; văn bản trích từ Word đã nằm trong câu lệnh. */
export function attachmentFiles(input: GenerateExamInput): LlmFile[] {
  return input.attachments.flatMap((file): LlmFile[] => {
    if (file.kind === 'image') {
      return [{ kind: 'image', mediaType: file.mediaType, dataBase64: file.dataBase64 }]
    }
    if (file.kind === 'pdf') return [{ kind: 'pdf', name: file.name, dataBase64: file.dataBase64 }]
    return []
  })
}

const DraftSchema = GeneratedExamSchema.pick({ title: true, rationale: true }).extend({
  questions: z.array(z.unknown()).min(1),
})
const QuestionListSchema = z.object({ questions: z.array(z.unknown()) })

interface Draft {
  title: string
  rationale: string[]
  questions: GeneratedQuestion[]
}

function parseDraft(scope: QuestionScope) {
  return (data: unknown): ParseOutcome<Draft> => {
    const envelope = DraftSchema.safeParse(data)
    if (!envelope.success) return { ok: false, issues: zodIssues(envelope.error) }
    const checked = checkQuestions(envelope.data.questions, scope)
    if (checked.questions.length === 0) return { ok: false, issues: checked.issues }
    return { ok: true, value: { ...envelope.data, questions: checked.questions } }
  }
}

function parseQuestionList(scope: QuestionScope) {
  return (data: unknown): ParseOutcome<GeneratedQuestion[]> => {
    const list = QuestionListSchema.safeParse(data)
    if (!list.success) return { ok: false, issues: zodIssues(list.error) }
    return { ok: true, value: checkQuestions(list.data.questions, scope).questions }
  }
}

export interface ExamPipelineContext {
  client: LlmClient
  model: string
  input: GenerateExamInput
  options: GenerateExamOptions
}

interface Progress {
  report(done: number): void
  /** Hàm nhận stream cho một lượt gọi: đếm câu đã viết xong, cộng với `base`, tối đa `cap`. */
  stream(base: number, cap: number): (delta: string) => void
}

function createProgress(total: number, options: GenerateExamOptions): Progress {
  let last = -1
  const report = (done: number) => {
    const value = Math.min(done, total)
    if (value === last) return
    last = value
    options.onProgress?.(value, total)
  }
  return {
    report,
    stream(base, cap) {
      const counter = createArrayItemCounter('questions')
      return (delta) => report(base + Math.min(counter.push(delta), cap))
    },
  }
}

interface PipelineState {
  kept: GeneratedQuestion[]
  trimmed: number
  missing: Mix
  tokens: TokenUsage
}

interface FillOutcome {
  state: PipelineState
  /** `true` khi lượt này lỗi: không xin bổ sung thêm nữa. */
  stop: boolean
}

/** Một lượt xin bổ sung câu thiếu; lỗi (trừ khi bị hủy) chỉ dừng việc bổ sung. */
async function fillRound(
  ctx: ExamPipelineContext,
  scope: Omit<QuestionScope, 'existing' | 'types'>,
  state: PipelineState,
  progress: Progress,
): Promise<FillOutcome> {
  const { input, options } = ctx
  const missingTotal = mixTotal(state.missing)
  const types = typesOf(state.missing)
  const request: LlmRequest = {
    model: ctx.model,
    ...fillMissingPrompt(input, state.missing, state.kept),
    files: [],
    schema: examJsonSchema({ skillIds: [...scope.skillIds], types, withHeader: false }),
    maxOutputTokens: examTokenBudget(missingTotal, options.deep),
    deep: options.deep,
    signal: options.signal,
  }
  try {
    const result = await callStructured({
      client: ctx.client,
      request,
      retries: 0,
      parse: parseQuestionList({ ...scope, types: new Set(types), existing: state.kept }),
      onAttempt: () => progress.stream(state.kept.length, missingTotal),
    })
    const fit = fitToMix([...state.kept, ...result.value], input.mix)
    const next = {
      kept: fit.kept,
      trimmed: state.trimmed + fit.trimmed,
      missing: fit.missing,
      tokens: addTokens(state.tokens, result.tokens),
    }
    return { state: next, stop: false }
  } catch (error) {
    const used = addTokens(state.tokens, isAiError(error) ? (error.usage ?? NO_TOKENS) : NO_TOKENS)
    if (isAiError(error) && error.code === 'aborted') throw withUsage(error, used)
    return { state: { ...state, tokens: used }, stop: true }
  }
}

export async function generateExamWithAi(ctx: ExamPipelineContext): Promise<GenerateExamResult> {
  const { client, input, options } = ctx
  const skillIds = allowedSkills(input).map((skill) => skill.id)
  if (skillIds.length === 0) {
    throw new AiError('unknown', { message: 'Chưa chọn được kỹ năng nào cho đề này.' })
  }
  const total = mixTotal(input.mix)
  const types = typesOf(input.mix)
  const progress = createProgress(total, options)
  progress.report(0)

  const first = await callStructured({
    client,
    request: {
      model: ctx.model,
      ...generateExamPrompt(input),
      files: attachmentFiles(input),
      schema: examJsonSchema({ skillIds, types, withHeader: true }),
      maxOutputTokens: examTokenBudget(total, options.deep),
      deep: options.deep,
      signal: options.signal,
    },
    parse: parseDraft({ skillIds: new Set(skillIds), types: new Set(types), existing: [] }),
    onAttempt: () => progress.stream(0, total),
  })
  const fit = fitToMix(first.value.questions, input.mix)
  let state: PipelineState = { ...fit, tokens: first.tokens }
  progress.report(state.kept.length)

  for (let round = 0; round < MAX_FILL_ROUNDS && mixTotal(state.missing) > 0; round += 1) {
    const next = await fillRound(ctx, { skillIds: new Set(skillIds) }, state, progress)
    state = next.state
    progress.report(state.kept.length)
    if (next.stop) break
  }
  if (state.kept.length === 0) {
    throw new AiError('invalid_output', {
      detail: 'Không có câu nào khớp cơ cấu đề.',
      usage: state.tokens,
    })
  }

  const output: GeneratedExam = GeneratedExamSchema.parse({
    title: first.value.title,
    rationale: first.value.rationale,
    questions: state.kept,
  })
  return {
    output,
    usage: { provider: client.mode, model: ctx.model, ...state.tokens },
    trimmed: state.trimmed,
    missing: mixTotal(state.missing),
  }
}
