/** Dữ liệu và client giả dùng chung cho test của packages/ai (không xuất ra ngoài package). */
import type { GeneratedQuestion, Level, Mix } from '@dvs/shared'
import type { LlmClient, LlmRequest, LlmResponse } from './providers/llm'
import type { GenerateExamRequest } from './types'

export const TOPIC = 'g6.luy-thua'
export const SKILL_VALUE = 'g6.luy-thua.tinh-gia-tri'
export const SKILL_MULTIPLY = 'g6.luy-thua.nhan-cung-co-so'
export const ERROR_MULTIPLY = 'g6.luy-thua.err.nham-voi-phep-nhan'

export function mixOf(mcq: [number, number, number], essay: [number, number, number]): Mix {
  return {
    mcq: { easy: mcq[0], medium: mcq[1], hard: mcq[2] },
    essay: { easy: essay[0], medium: essay[1], hard: essay[2] },
  }
}

export function examRequest(overrides: Partial<GenerateExamRequest> = {}): GenerateExamRequest {
  return {
    studentId: 'student-1',
    student: { displayName: 'Minh', grade: 6, notes: {} },
    kind: 'practice',
    gradeOfContent: 6,
    topicIds: [TOPIC],
    skillIds: [],
    mix: mixOf([1, 1, 0], [0, 1, 0]),
    ...overrides,
  }
}

export function mcq(n: number, level: Level = 'easy', skillId = SKILL_VALUE): GeneratedQuestion {
  return {
    type: 'mcq',
    level,
    skillId,
    target: null,
    text: `Giá trị của $2^${n}$ là:`,
    choices: [`$${2 * n}$`, `$${n * n}$`, `$${2 ** n}$`, `$${n + 2}$`],
    answer: 'C',
    solution: `$2^${n} = ${2 ** n}$.`,
    distractors: { A: ERROR_MULTIPLY, B: null, D: null },
  }
}

export function essay(
  n: number,
  level: Level = 'medium',
  skillId = SKILL_VALUE,
): GeneratedQuestion {
  return {
    type: 'essay',
    level,
    skillId,
    target: null,
    text: `Tính $3^${n}$.`,
    answer: `$${3 ** n}$`,
    solution: `$3^${n} = ${3 ** n}$.`,
  }
}

export type FakeStep = string | Error | ((request: LlmRequest) => string)

export interface FakeClient extends LlmClient {
  readonly requests: LlmRequest[]
}

/** Client giả trả lần lượt các bước; mỗi lượt tốn 100 token vào, 50 token ra. */
export function fakeClient(
  steps: readonly FakeStep[],
  mode: 'claude' | 'gemini' = 'claude',
): FakeClient {
  const requests: LlmRequest[] = []
  return {
    mode,
    requests,
    async complete(request): Promise<LlmResponse> {
      requests.push(request)
      const step = steps[requests.length - 1]
      if (step === undefined) throw new Error('fakeClient: hết kịch bản')
      if (step instanceof Error) throw step
      const text = typeof step === 'function' ? step(request) : step
      request.onText?.(text)
      return { text, inputTokens: 100, outputTokens: 50 }
    },
  }
}
