/** Gọi AI: giới hạn R7, ghi ai_usage, lỗi AI, hủy giữa chừng. */
import { AiError, type AiProvider, createMockProvider } from '@dvs/ai'
import { getTopicsByGrade } from '@dvs/curriculum'
import { serve } from '@hono/node-server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { aiUsage, exams } from '../db/schema'
import { createTestServer, type TestServer } from '../testing'
import {
  generateBody,
  gradeAll,
  json,
  newExam,
  newStudent,
  questionsOf,
  readEvents,
  type Session,
  tutor,
} from './helpers'

let server: TestServer | undefined
afterEach(() => {
  server?.close()
  server = undefined
  vi.restoreAllMocks()
})

async function setup(env: Record<string, string> = {}, ai: Partial<AiProvider> = {}) {
  const provider: AiProvider = { ...createMockProvider({ latencyMs: 0 }), ...ai }
  server = await createTestServer(env, { ai: provider })
  const session = await tutor(server, 'ai@example.com')
  return { server, session, studentId: await newStudent(session) }
}

async function generate(session: Session, studentId: string) {
  return (await readEvents(await session.post('/api/exams/generate', generateBody(studentId)))).at(
    -1,
  )
}

function deferred<T>() {
  let resolve: (value: T) => void = () => {}
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

describe('R7 – giới hạn lượt gọi AI mỗi giờ', () => {
  test('hết lượt: SSE báo rate_limited, endpoint khác trả 429, chấm bài vẫn lưu', async () => {
    const { session, studentId } = await setup({ AI_RATE_LIMIT_PER_HOUR: '2' })
    const examId = await newExam(session, studentId)
    expect((await session.post(`/api/exams/${examId}/verify`)).status).toBe(200)
    expect(await json(await session.get('/api/usage'))).toMatchObject({
      limit: 2,
      used: 2,
      remaining: 0,
    })

    const event = await generate(session, studentId)
    expect(event).toMatchObject({
      type: 'error',
      code: 'rate_limited',
      message: 'Đã dùng hết lượt AI trong lúc này. Chờ một lúc rồi thử lại.',
    })
    const outcome = await json(await gradeAll(session, examId, 'correct'))
    expect(outcome.analysisError.code).toBe('rate_limited')
    expect((await json(await session.get(`/api/exams/${examId}`))).grading.results).toHaveLength(4)
    const analyze = await session.post(`/api/exams/${examId}/analyze`)
    expect(analyze.status).toBe(429)
    expect((await json(analyze)).error.code).toBe('rate_limited')
  })

  test('gọi song song không lách được giới hạn; gia sư khác không bị ảnh hưởng', async () => {
    const { server, session, studentId } = await setup({
      AI_RATE_LIMIT_PER_HOUR: '3',
    })
    const events = await Promise.all(Array.from({ length: 8 }, () => generate(session, studentId)))
    const done = events.filter((event) => event?.type === 'done').length
    expect(done).toBeGreaterThan(0)
    expect(done).toBeLessThanOrEqual(3)
    const other = await tutor(server, 'khac@example.com')
    expect((await generate(other, await newStudent(other)))?.type).toBe('done')
  })

  test('lượt cũ hơn một giờ không còn tính', async () => {
    const { server, session, studentId } = await setup({ AI_RATE_LIMIT_PER_HOUR: '1' })
    await newExam(session, studentId)
    const { db } = server.runtime
    await db.update(aiUsage).set({ createdAt: Date.now() - 61 * 60 * 1000 })
    expect((await generate(session, studentId))?.type).toBe('done')
  })
})

describe('lỗi AI', () => {
  test('soạn đề lỗi: sự kiện error tiếng Việt, không lưu đề, vẫn ghi token đã dùng', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { server, session, studentId } = await setup(
      {},
      {
        generateExam: () =>
          Promise.reject(
            new AiError('auth', {
              detail: 'chi tiết nội bộ',
              usage: { inputTokens: 7, outputTokens: 0, calls: 1 },
            }),
          ),
      },
    )
    const event = await generate(session, studentId)
    expect(event).toEqual({
      type: 'error',
      code: 'auth',
      message: 'Không kết nối được dịch vụ AI. Kiểm tra lại API key trong file .env.',
    })
    expect(await server.runtime.db.select().from(exams)).toEqual([])
    const usage = await server.runtime.db.select().from(aiUsage)
    expect(usage).toMatchObject([{ kind: 'generate', inputTokens: 7 }])
  })

  test('lỗi bất ngờ trong luồng → error "unknown", không lộ chi tiết', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { session, studentId } = await setup(
      {},
      { generateExam: () => Promise.reject(new Error('bí mật nội bộ')) },
    )
    const event = await generate(session, studentId)
    expect(event).toMatchObject({ type: 'error', code: 'unknown' })
    expect(JSON.stringify(event)).not.toContain('bí mật')
  })

  test('phân tích lỗi sau khi chấm lại: bản phân tích cũ không còn hiện', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const mock = createMockProvider({ latencyMs: 0 })
    const analyzeResults = vi.fn(mock.analyzeResults)
    const { session, studentId } = await setup({}, { analyzeResults })
    const examId = await newExam(session, studentId)
    await gradeAll(session, examId, 'wrong')
    analyzeResults.mockRejectedValueOnce(new AiError('network'))
    const outcome = await json(await gradeAll(session, examId, 'correct'))
    expect(outcome).toMatchObject({ analysis: null, analysisError: { code: 'network' } })
    const detail = await json(await session.get(`/api/exams/${examId}`))
    expect(detail.analysis).toBeNull()
    expect(detail.grading.results[0].status).toBe('correct')
  })

  test('AI chỉ nhận tên gọi, không nhận họ tên đầy đủ hay email', async () => {
    const mock = createMockProvider({ latencyMs: 0 })
    const generateExam = vi.fn(mock.generateExam)
    const analyzeResults = vi.fn(mock.analyzeResults)
    const { session, studentId } = await setup({}, { generateExam, analyzeResults })
    const examId = await newExam(session, studentId)
    await gradeAll(session, examId, 'wrong')
    await newExam(session, studentId)
    const sent = JSON.stringify([generateExam.mock.calls, analyzeResults.mock.calls])
    expect(sent).toContain('Minh Khôi')
    expect(sent).not.toContain('Nguyễn')
    expect(sent).not.toContain('ai@example.com')
    // Đề thứ hai biết lịch sử, kỹ năng đang hổng và các câu đã giao.
    const second = generateExam.mock.calls[1]?.[0]
    expect(second?.recentQuestions).toHaveLength(4)
    expect(second?.recentQuestions?.every((question) => question.sourceId)).toBe(true)
    expect(second?.gapSkillIds?.length).toBeGreaterThan(0)
    expect(second?.historyDigest).toContain('đúng 0/4')
  })

  test('hơn 30 câu đã giao: chỉ gửi 30 câu gần nhất, soạn vẫn được', async () => {
    const mock = createMockProvider({ latencyMs: 0 })
    const generateExam = vi.fn(mock.generateExam)
    const { session, studentId } = await setup({}, { generateExam })
    const topicIds = getTopicsByGrade(6).map((topic) => topic.id)
    for (let index = 0; index < 9; index += 1) await newExam(session, studentId, { topicIds })
    expect(generateExam.mock.calls[8]?.[0].recentQuestions).toHaveLength(30)
  })
})

describe('dữ liệu đổi trong lúc AI đang chạy', () => {
  test('phân tích của lần chấm cũ về muộn không đè lên lần chấm mới (R4)', async () => {
    const mock = createMockProvider({ latencyMs: 0 })
    const started = deferred<void>()
    const release = deferred<void>()
    const analyzeResults = vi.fn(mock.analyzeResults)
    const { session, studentId } = await setup({}, { analyzeResults })
    const examId = await newExam(session, studentId)
    analyzeResults.mockImplementationOnce(async (...args) => {
      started.resolve()
      await release.promise
      return mock.analyzeResults(...args)
    })
    const slow = gradeAll(session, examId, 'wrong', 'hard')
    await started.promise
    const latest = await json(await gradeAll(session, examId, 'correct', 'easy'))
    release.resolve()

    const stale = await slow
    expect(stale.status).toBe(409)
    expect((await json(stale)).error.code).toBe('grading_changed')
    const detail = await json(await session.get(`/api/exams/${examId}`))
    expect(detail.grading.fit).toBe('easy')
    expect(detail.analysis.id).toBe(latest.analysis.id)
  })

  test('đổi phương án trong lúc kiểm tra chéo: câu đó không được đánh dấu khớp (R3)', async () => {
    const mock = createMockProvider({ latencyMs: 0 })
    const started = deferred<void>()
    const release = deferred<void>()
    const { session, studentId } = await setup(
      {},
      {
        solveIndependently: async (...args) => {
          started.resolve()
          await release.promise
          return mock.solveIndependently(...args)
        },
      },
    )
    const examId = await newExam(session, studentId)
    const questions = await questionsOf(session, examId)
    const target = questions.find((question) => question.type === 'mcq')
    const verifying = session.post(`/api/exams/${examId}/verify`)
    await started.promise
    const swapped = questions.map((question) => {
      if (question.id !== target?.id) return question
      const [a = '', b = '', ...others] = question.choices ?? []
      return { ...question, choices: [b, a, ...others] }
    })
    const edited = await session.put(`/api/exams/${examId}/questions`, { questions: swapped })
    expect(edited.status).toBe(200)
    release.resolve()
    expect((await verifying).status).toBe(200)

    const after = await questionsOf(session, examId)
    const status = (id?: string) => after.find((question) => question.id === id)?.verifyStatus
    expect(['match', 'mismatch']).not.toContain(status(target?.id))
    const others = after.filter((question) => question.id !== target?.id)
    expect(others.every(({ verifyStatus }) => verifyStatus !== 'none')).toBe(true)
  })
})

describe('ngắt kết nối', () => {
  test('client đóng kết nối HTTP thật giữa chừng: AI bị hủy, không lưu đề', async () => {
    let aborted = false
    const started = deferred<void>()
    const finished = deferred<void>()
    const { server, session, studentId } = await setup(
      {},
      {
        generateExam: (_input, { signal, onProgress }) =>
          new Promise((_resolve, reject) => {
            onProgress?.(1, 4)
            started.resolve()
            signal?.addEventListener('abort', () => {
              aborted = true
              reject(new AiError('aborted'))
              finished.resolve()
            })
          }),
      },
    )
    const listening = deferred<number>()
    const http = serve({ fetch: server.app.fetch, port: 0 }, (info) => listening.resolve(info.port))
    try {
      const url = `http://localhost:${await listening.promise}/api/exams/generate`
      const client = new AbortController()
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'http://localhost:5173',
          cookie: session.cookieHeader(),
        },
        body: JSON.stringify(generateBody(studentId)),
        signal: client.signal,
      })
      expect(response.status).toBe(200)
      const reader = response.body?.getReader()
      const chunk = await reader?.read()
      expect(new TextDecoder().decode(chunk?.value)).toContain('event: progress')
      await started.promise
      client.abort()
      await finished.promise
    } finally {
      http.close()
    }
    expect(aborted).toBe(true)
    expect(await server.runtime.db.select().from(exams)).toEqual([])
  })
})

describe('hình minh họa (P2)', () => {
  test('SVG của AI được làm sạch trước khi lưu', async () => {
    const usage = {
      provider: 'mock' as const,
      model: 'mock',
      inputTokens: 0,
      outputTokens: 0,
      calls: 1,
    }
    const svg =
      '<svg viewBox="0 0 9 9" onload="alert(1)"><script>alert(1)</script><path d="M0 0L9 9"/></svg>'
    const { session, studentId } = await setup(
      {},
      { drawFigure: () => Promise.resolve({ output: { svg, alt: 'Đoạn thẳng' }, usage }) },
    )
    const examId = await newExam(session, studentId)
    const [question] = await questionsOf(session, examId)
    const res = await session.post(`/api/exams/${examId}/figure/${question?.id}`, {})
    expect(res.status).toBe(200)
    const { figureSvg } = await json(res)
    expect(figureSvg).toContain('aria-label="Đoạn thẳng"')
    expect(figureSvg).not.toMatch(/alert|onload|script/)
    const [saved] = await questionsOf(session, examId)
    expect(saved?.figureSvg).toBe(figureSvg)
  })

  test('mock không có hình cho câu này → lỗi tiếng Việt', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { session, studentId } = await setup()
    const examId = await newExam(session, studentId)
    const [question] = await questionsOf(session, examId)
    const res = await session.post(`/api/exams/${examId}/figure/${question?.id}`, {})
    expect(res.status).toBe(502)
    expect((await json(res)).error.message).toContain('chưa có hình')
    expect((await session.post(`/api/exams/${examId}/figure/khong-co`, {})).status).toBe(404)
  })
})
