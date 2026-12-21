/**
 * `AiProvider` chế độ mock: không gọi mạng, đọc dữ liệu giả ở packages/mock-data. Soạn đề giả lập
 * độ trễ `MOCK_LATENCY_MS` chia đều cho từng câu; các tác vụ khác trễ ngắn. Luôn tôn trọng AbortSignal.
 */
import { loadMockData, type MockData } from '@dvs/mock-data'
import {
  AnalyzeInputSchema,
  FigureInputSchema,
  GenerateExamInputSchema,
  PhotoGradeInputSchema,
  ReportInputSchema,
  SolveInputSchema,
} from '@dvs/shared'
import { parseInput } from '../input'
import { mockAnalyze } from '../mock/analysis'
import { MOCK_MODEL, mockUsage } from '../mock/common'
import { mockDrawFigure } from '../mock/figure'
import { mockGenerateExam } from '../mock/generate'
import { mockPhotoGrade } from '../mock/photo'
import { mockParentMessage } from '../mock/report'
import { mockSolve } from '../mock/verify'
import { sleep } from '../sleep'
import type { AiCallOptions, AiProvider, AiResult } from '../types'

/** Độ trễ tối đa của các tác vụ ngoài soạn đề. */
const SHORT_DELAY_MAX_MS = 250
const SHORT_DELAY_RATIO = 4

export interface MockProviderOptions {
  latencyMs: number
  /** Dữ liệu mẫu; mặc định nạp từ packages/mock-data/fixtures (có cache). */
  data?: MockData | (() => MockData)
  now?: () => number
}

export function createMockProvider(options: MockProviderOptions): AiProvider {
  const now = options.now ?? Date.now
  const source = options.data
  const data = (): MockData => {
    if (source === undefined) return loadMockData()
    return typeof source === 'function' ? source() : source
  }
  const shortDelay = Math.min(SHORT_DELAY_MAX_MS, options.latencyMs / SHORT_DELAY_RATIO)

  async function quick<T>(opts: AiCallOptions | undefined, task: () => T): Promise<AiResult<T>> {
    await sleep(shortDelay, opts?.signal)
    return { output: task(), usage: mockUsage() }
  }

  return {
    mode: 'mock',
    model: MOCK_MODEL,
    fastModel: MOCK_MODEL,

    generateExam(request, opts) {
      const input = parseInput(GenerateExamInputSchema, request)
      return mockGenerateExam(input, opts, { data: data(), latencyMs: options.latencyMs, now })
    },
    solveIndependently(request, opts) {
      const input = parseInput(SolveInputSchema, request)
      return quick(opts, () => mockSolve(input, data()))
    },
    analyzeResults(request, opts) {
      const input = parseInput(AnalyzeInputSchema, request)
      return quick(opts, () => mockAnalyze(input, data()))
    },
    writeParentMessage(request, opts) {
      const input = parseInput(ReportInputSchema, request)
      return quick(opts, () => mockParentMessage(input, data()))
    },
    gradeFromPhotos(request, opts) {
      const input = parseInput(PhotoGradeInputSchema, request)
      return quick(opts, () => mockPhotoGrade(input, data()))
    },
    drawFigure(request, opts) {
      const input = parseInput(FigureInputSchema, request)
      return quick(opts, () => mockDrawFigure(input, data()))
    },
  }
}
