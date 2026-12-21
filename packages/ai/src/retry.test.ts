import { GeneratedExamSchema, GenerateExamInputSchema } from '@dvs/shared'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { generateExamWithAi } from './exam-pipeline'
import { parseInput } from './input'
import type { LlmRequest } from './providers/llm'
import { callStructured, parseJsonText, parseWith } from './retry'
import { essay, examRequest, fakeClient, mcq, mixOf, SKILL_MULTIPLY } from './testing'
import { AiError, type GenerateExamRequest, isAiError } from './types'

const NameSchema = z.object({ name: z.string().min(1) })

function baseRequest(): LlmRequest {
  return {
    model: 'm',
    system: 'hệ thống',
    user: 'yêu cầu',
    files: [],
    schema: {},
    maxOutputTokens: 100,
    deep: false,
  }
}

async function caught(promise: Promise<unknown>): Promise<AiError> {
  try {
    await promise
  } catch (error) {
    if (isAiError(error)) return error
    throw error
  }
  throw new Error('Không có lỗi')
}

describe('parseJsonText', () => {
  it('đọc được JSON bọc trong ```json', () => {
    expect(parseJsonText('```json\n{"a":1}\n```')).toEqual({ ok: true, value: { a: 1 } })
  })

  it('báo lỗi khi không phải JSON', () => {
    const outcome = parseJsonText('xin chào')
    expect(outcome.ok).toBe(false)
  })
})

describe('callStructured', () => {
  it('gọi lại một lần kèm lời nhắc khi kết quả đầu sai, cộng dồn token', async () => {
    const client = fakeClient(['{"name": ""}', '{"name": "Minh"}'])
    const result = await callStructured({
      client,
      request: baseRequest(),
      parse: parseWith(NameSchema),
    })
    expect(result.value).toEqual({ name: 'Minh' })
    expect(result.tokens).toEqual({ inputTokens: 200, outputTokens: 100, calls: 2 })
    expect(client.requests[0]?.user).toBe('yêu cầu')
    expect(client.requests[1]?.user).toContain('KẾT QUẢ LẦN TRƯỚC KHÔNG DÙNG ĐƯỢC')
    expect(client.requests[1]?.user).toContain('name')
  })

  it('sai cả hai lần → invalid_output kèm số token đã dùng', async () => {
    const client = fakeClient(['không phải json', '{"name": 1}'])
    const error = await caught(
      callStructured({ client, request: baseRequest(), parse: parseWith(NameSchema) }),
    )
    expect(error.code).toBe('invalid_output')
    expect(error.usage).toEqual({ inputTokens: 200, outputTokens: 100, calls: 2 })
  })

  it('invalid_output do nhà cung cấp (bị cắt, từ chối) cũng được gọi lại', async () => {
    const client = fakeClient([
      new AiError('invalid_output', { detail: 'Claude dừng: max_tokens' }),
      '{"name": "Minh"}',
    ])
    const result = await callStructured({
      client,
      request: baseRequest(),
      parse: parseWith(NameSchema),
    })
    expect(result.value.name).toBe('Minh')
    expect(client.requests[1]?.user).toContain('max_tokens')
  })

  it('lỗi khác (mạng, key) không gọi lại', async () => {
    const client = fakeClient([new AiError('rate_limited'), '{"name": "Minh"}'])
    const error = await caught(
      callStructured({ client, request: baseRequest(), parse: parseWith(NameSchema) }),
    )
    expect(error.code).toBe('rate_limited')
    expect(client.requests).toHaveLength(1)
    expect(error.usage?.calls).toBe(1)
  })

  it('đã hủy thì không gọi', async () => {
    const controller = new AbortController()
    controller.abort()
    const client = fakeClient(['{"name": "Minh"}'])
    const error = await caught(
      callStructured({
        client,
        request: { ...baseRequest(), signal: controller.signal },
        parse: parseWith(NameSchema),
      }),
    )
    expect(error.code).toBe('aborted')
    expect(client.requests).toHaveLength(0)
  })
})

function examJson(questions: unknown[]): string {
  return JSON.stringify({ title: 'Đề luyện lũy thừa', rationale: ['Ý 1'], questions })
}

function questionsJson(questions: unknown[]): string {
  return JSON.stringify({ questions })
}

function run(
  client: ReturnType<typeof fakeClient>,
  request: GenerateExamRequest,
  onProgress?: (d: number, t: number) => void,
) {
  return generateExamWithAi({
    client,
    model: 'claude-test',
    input: parseInput(GenerateExamInputSchema, request),
    options: { deep: false, onProgress },
  })
}

describe('generateExamWithAi', () => {
  const request = examRequest({ mix: mixOf([1, 1, 0], [0, 1, 0]) })

  it('đúng ngay lần đầu: giữ nguyên, xếp trắc nghiệm trước, dễ → khó', async () => {
    const client = fakeClient([examJson([essay(2), mcq(3, 'medium'), mcq(4, 'easy')])])
    const progress: number[] = []
    const result = await run(client, request, (done) => progress.push(done))
    expect(GeneratedExamSchema.parse(result.output)).toBeTruthy()
    expect(result.output.questions.map((q) => `${q.type}/${q.level}`)).toEqual([
      'mcq/easy',
      'mcq/medium',
      'essay/medium',
    ])
    expect(result).toMatchObject({ trimmed: 0, missing: 0 })
    expect(result.usage).toEqual({
      provider: 'claude',
      model: 'claude-test',
      inputTokens: 100,
      outputTokens: 50,
      calls: 1,
    })
    expect(progress.at(0)).toBe(0)
    expect(progress.at(-1)).toBe(3)
  })

  it('kỹ năng sai ở mọi câu → gọi lại kèm lời nhắc, rồi dùng kết quả đúng', async () => {
    const bad = { ...mcq(3), skillId: 'g6.luy-thua.khong-co' }
    const client = fakeClient([
      examJson([bad]),
      examJson([mcq(3, 'easy'), mcq(4, 'medium'), essay(2)]),
    ])
    const result = await run(client, request)
    expect(result.output.questions).toHaveLength(3)
    expect(client.requests[1]?.user).toContain('g6.luy-thua.khong-co')
    expect(result.usage.calls).toBe(2)
  })

  it('chuẩn hóa chữ cái đáp án và bỏ phương án nhiễu gắn vào đáp án đúng', async () => {
    const messy = {
      ...mcq(3, 'easy'),
      answer: 'c.',
      choices: ['A. $6$', 'B. $9$', 'C. $8$', 'D. $5$'],
      distractors: {
        A: null,
        C: 'g6.luy-thua.err.khong-ton-tai',
        D: 'g6.luy-thua.err.khong-ton-tai',
      },
      sourceId: 'bia-dat',
    }
    const client = fakeClient([examJson([messy, mcq(4, 'medium'), essay(2)])])
    const result = await run(client, request)
    const first = result.output.questions[0]
    expect(first?.answer).toBe('C')
    expect(first?.choices?.[0]).toBe('$6$')
    expect(first?.distractors).toEqual({ A: null, D: null })
    expect(first?.sourceId).toBeUndefined()
  })

  it('thừa câu → cắt bớt và báo số câu thừa', async () => {
    const client = fakeClient([
      examJson([mcq(3, 'easy'), mcq(5, 'easy'), mcq(4, 'medium'), essay(2), essay(3)]),
    ])
    const result = await run(client, request)
    expect(result.output.questions).toHaveLength(3)
    expect(result.trimmed).toBe(2)
  })

  it('thiếu câu → xin bổ sung đúng phần thiếu, kèm danh sách câu đã có', async () => {
    const client = fakeClient([
      examJson([mcq(3, 'easy')]),
      questionsJson([mcq(4, 'medium'), essay(2)]),
    ])
    const progress: number[] = []
    const result = await run(client, request, (done) => progress.push(done))
    expect(result.output.questions).toHaveLength(3)
    expect(result.missing).toBe(0)
    const fill = client.requests[1]
    expect(fill?.user).toContain('ĐỀ CÒN THIẾU 2 CÂU')
    expect(fill?.user).toContain('Giá trị của $2^3$ là:')
    expect(progress.at(-1)).toBe(3)
  })

  it('bổ sung tối đa 2 lần, sau đó trả về số câu còn thiếu', async () => {
    const client = fakeClient([
      examJson([mcq(3, 'easy')]),
      questionsJson([]),
      questionsJson([mcq(3, 'easy')]),
      questionsJson([mcq(4, 'medium'), essay(2)]),
    ])
    const result = await run(client, request)
    expect(client.requests).toHaveLength(3)
    expect(result.output.questions).toHaveLength(1)
    expect(result.missing).toBe(2)
    expect(result.usage.calls).toBe(3)
  })

  it('lỗi khi bổ sung (không phải hủy) chỉ dừng việc bổ sung', async () => {
    const client = fakeClient([examJson([mcq(3, 'easy')]), new AiError('network')])
    const result = await run(client, request)
    expect(result.output.questions).toHaveLength(1)
    expect(result.missing).toBe(2)
    expect(result.usage.calls).toBe(2)
  })

  it('kỹ năng gia sư chọn là danh sách hợp lệ duy nhất', async () => {
    const picked = examRequest({ skillIds: [SKILL_MULTIPLY], mix: mixOf([1, 1, 1], [0, 0, 0]) })
    const client = fakeClient([
      examJson([mcq(3, 'easy'), mcq(4, 'medium'), mcq(5, 'hard')]),
      examJson([
        mcq(3, 'easy', SKILL_MULTIPLY),
        mcq(4, 'medium', SKILL_MULTIPLY),
        mcq(5, 'hard', SKILL_MULTIPLY),
      ]),
    ])
    const result = await run(client, picked)
    expect(result.output.questions.every((q) => q.skillId === SKILL_MULTIPLY)).toBe(true)
    const schema = JSON.stringify(client.requests[0]?.schema)
    expect(schema).toContain(SKILL_MULTIPLY)
    expect(schema).not.toContain('g6.luy-thua.tinh-gia-tri')
  })

  it('bị hủy khi đang bổ sung → ném aborted kèm token', async () => {
    const client = fakeClient([examJson([mcq(3, 'easy')]), new AiError('aborted')])
    const error = await caught(run(client, request))
    expect(error.code).toBe('aborted')
    expect(error.usage?.calls).toBe(2)
  })
})
