import { getSkillsByTopic } from '@dvs/curriculum'
import { createRng, loadMockData, type MockQuestion } from '@dvs/mock-data'
import {
  type AnalyzeItem,
  GeneratedExamSchema,
  type Mix,
  mixTotal,
  type PhotoGradeQuestion,
  type ReportSummary,
} from '@dvs/shared'
import { describe, expect, it } from 'vitest'
import { findUnsupportedNumbers } from '../facts'
import { MOCK_UNSOLVED_ANSWER } from '../mock/verify'
import { examRequest, TOPIC } from '../testing'
import { type AiError, isAiError } from '../types'
import { createMockProvider } from './mock'

const data = loadMockData()
const NOW = Date.UTC(2026, 11, 22, 3)
const ai = createMockProvider({ latencyMs: 0, data, now: () => NOW })
const TOPIC_SKILLS = new Set(getSkillsByTopic(TOPIC).map((skill) => skill.id))
const TYPES = ['mcq', 'essay'] as const
const LEVELS = ['easy', 'medium', 'hard'] as const
const SLOT_MAX = 2
const COMBOS = 20

// Kho con cố định của chủ đề test (đúng SLOT_MAX câu mỗi loại × mức), không phụ thuộc cỡ kho mẫu.
const SMALL_POOL = TYPES.flatMap((type) =>
  LEVELS.flatMap((level) =>
    data.questions
      .filter((q) => q.topicId === TOPIC && q.type === type && q.level === level)
      .slice(0, SLOT_MAX),
  ),
)
const smallAi = createMockProvider({
  latencyMs: 0,
  data: { ...data, questions: SMALL_POOL },
  now: () => NOW,
})

function fixture(id: string): MockQuestion {
  const question = data.questionById.get(id)
  if (!question) throw new Error(`Thiếu câu mẫu ${id}`)
  return question
}

/** Cơ cấu ngẫu nhiên trong sức chứa của kho con (2 câu mỗi loại × mức), tổng ≥ 3. */
function randomMix(rng: () => number): Mix {
  for (;;) {
    const slot = () => Math.floor(rng() * (SLOT_MAX + 1))
    const mix = {
      mcq: { easy: slot(), medium: slot(), hard: slot() },
      essay: { easy: slot(), medium: slot(), hard: slot() },
    }
    if (mixTotal(mix) >= 3) return mix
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

describe('mock: soạn đề với 20 tổ hợp yêu cầu ngẫu nhiên', () => {
  const rng = createRng(2026)
  const cases = Array.from({ length: COMBOS }, (_, index) => ({
    index,
    mix: randomMix(rng),
    kind: rng() < 0.3 ? ('diagnostic' as const) : ('practice' as const),
    studentId: `hs-${Math.floor(rng() * 1000)}`,
    recent: [...SMALL_POOL]
      .filter(() => rng() < 0.3)
      .map((q) => ({ sourceId: q.id, text: q.text })),
    focusText: rng() < 0.5 ? 'so sánh lũy thừa' : undefined,
  }))

  it.each(cases)('tổ hợp $index: đúng cơ cấu, đúng kỹ năng, không trùng câu', async (testCase) => {
    const result = await smallAi.generateExam(
      examRequest({
        studentId: testCase.studentId,
        kind: testCase.kind,
        mix: testCase.mix,
        recentQuestions: testCase.recent,
        ...(testCase.focusText ? { focusText: testCase.focusText } : {}),
      }),
      { deep: false },
    )
    const exam = GeneratedExamSchema.parse(result.output)
    for (const type of TYPES) {
      for (const level of LEVELS) {
        const count = exam.questions.filter((q) => q.type === type && q.level === level).length
        expect(count, `${type}/${level}`).toBe(testCase.mix[type][level])
      }
    }
    expect(result.missing).toBe(0)
    expect(exam.questions.every((q) => TOPIC_SKILLS.has(q.skillId))).toBe(true)
    const ids = exam.questions.map((q) => q.sourceId)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(exam.questions.map((q) => q.text)).size).toBe(exam.questions.length)
    const order = exam.questions.map((q) => TYPES.indexOf(q.type) * 10 + LEVELS.indexOf(q.level))
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(result.usage).toMatchObject({ provider: 'mock', inputTokens: 0, outputTokens: 0 })
  })
})

describe('mock: soạn đề', () => {
  const oneEach: Mix = {
    mcq: { easy: 1, medium: 1, hard: 1 },
    essay: { easy: 1, medium: 1, hard: 1 },
  }

  it('không lấy lại câu đã giao khi kho còn câu khác', async () => {
    const first = await ai.generateExam(examRequest({ mix: oneEach }), { deep: false })
    const recent = first.output.questions.map((q) => ({ sourceId: q.sourceId, text: q.text }))
    const second = await ai.generateExam(examRequest({ mix: oneEach, recentQuestions: recent }), {
      deep: false,
    })
    const before = new Set(recent.map((q) => q.sourceId))
    expect(second.output.questions.some((q) => before.has(q.sourceId))).toBe(false)
  })

  it('cùng em, cùng ngày → cùng đề (trộn ổn định)', async () => {
    const a = await ai.generateExam(examRequest({ mix: oneEach }), { deep: false })
    const b = await ai.generateExam(examRequest({ mix: oneEach }), { deep: false })
    expect(a.output).toEqual(b.output)
  })

  it('kho không đủ câu → báo số câu thiếu, không nhân bản câu', async () => {
    const mix: Mix = {
      mcq: { easy: 3, medium: 0, hard: 0 },
      essay: { easy: 0, medium: 0, hard: 0 },
    }
    const result = await smallAi.generateExam(examRequest({ mix }), { deep: false })
    expect(result.output.questions).toHaveLength(2)
    expect(result.missing).toBe(1)
  })

  it('chủ đề không có trong kho mẫu → lỗi tiếng Việt dễ hiểu', async () => {
    const error = await caught(
      smallAi.generateExam(
        examRequest({
          student: { displayName: 'Minh', grade: 8, notes: {} },
          gradeOfContent: 8,
          topicIds: ['g8.hang-dang-thuc'],
        }),
        { deep: false },
      ),
    )
    expect(error.code).toBe('unknown')
    expect(error.message).toContain('Kho dữ liệu mẫu')
  })

  it('giả lập độ trễ chia đều cho từng câu và báo tiến độ', async () => {
    const slow = createMockProvider({ latencyMs: 30, data, now: () => NOW })
    const progress: string[] = []
    await slow.generateExam(examRequest(), {
      deep: false,
      onProgress: (done, total) => progress.push(`${done}/${total}`),
    })
    expect(progress).toEqual(['0/3', '1/3', '2/3', '3/3'])
  })

  it('dừng ngay khi bị hủy', async () => {
    const slow = createMockProvider({ latencyMs: 5000, data, now: () => NOW })
    const controller = new AbortController()
    const pending = slow.generateExam(examRequest(), { deep: false, signal: controller.signal })
    setTimeout(() => controller.abort(), 10)
    const error = await caught(pending)
    expect(error.code).toBe('aborted')
  })

  it('tiêu đề, lời giải thích theo loại đề và yêu cầu tập trung', async () => {
    const result = await ai.generateExam(
      examRequest({ kind: 'diagnostic', focusText: 'so sánh lũy thừa' }),
      { deep: false },
    )
    expect(result.output.title).toContain('Kiểm tra đầu vào')
    expect(result.output.rationale.join(' ')).toContain('so sánh lũy thừa')
  })
})

describe('mock: giải độc lập (F06)', () => {
  const solveQuestion = (question: MockQuestion, id: string) => ({
    id,
    sourceId: question.id,
    type: question.type,
    text: question.text,
    ...(question.choices ? { choices: question.choices } : {}),
  })

  it('trả đáp án đúng, trừ câu mockVerifyMismatch', async () => {
    const plain = fixture('g6-lt-001')
    const mismatch = fixture('g6-lt-006')
    const essayMismatch = fixture('g6-lt-012')
    const result = await ai.solveIndependently({
      gradeOfContent: 6,
      questions: [
        solveQuestion(plain, 'q1'),
        solveQuestion(mismatch, 'q2'),
        solveQuestion(essayMismatch, 'q3'),
      ],
    })
    const [first, second, third] = result.output.answers
    expect(first).toMatchObject({ questionId: 'q1', answer: plain.answer })
    expect(second?.answer).not.toBe(mismatch.answer)
    expect(third?.answer).not.toBe(essayMismatch.answer)
  })

  it('tìm được câu theo nội dung khi không có sourceId; câu lạ thì nói rõ', async () => {
    const plain = fixture('g6-lt-007')
    const result = await ai.solveIndependently({
      gradeOfContent: 6,
      questions: [
        { id: 'q1', type: 'essay', text: plain.text },
        { id: 'q2', type: 'essay', text: 'Tính $1 + 1$.' },
      ],
    })
    expect(result.output.answers[0]?.answer).toBe(plain.answer)
    expect(result.output.answers[1]?.answer).toBe(MOCK_UNSOLVED_ANSWER)
  })
})

function analyzeItem(
  question: MockQuestion,
  position: number,
  status: AnalyzeItem['status'],
  note?: string,
): AnalyzeItem {
  return {
    questionId: `q${position}`,
    position,
    type: question.type,
    level: question.level,
    skillId: question.skillId,
    status,
    ...(note ? { note } : {}),
  }
}

describe('mock: phân tích lỗi (F08)', () => {
  const questions = ['g6-lt-001', 'g6-lt-003', 'g6-lt-020', 'g6-lt-010', 'g6-lt-011'].map(fixture)

  it('đề quá khó, tỉ lệ thấp → kịch bản khớp, số liệu thật, câu không ghi chú nói rõ thiếu thông tin', async () => {
    const results = [
      analyzeItem(questions[0] as MockQuestion, 0, 'correct'),
      analyzeItem(questions[1] as MockQuestion, 1, 'wrong', 'Cộng cả cơ số'),
      analyzeItem(questions[2] as MockQuestion, 2, 'wrong'),
      analyzeItem(questions[3] as MockQuestion, 3, 'skipped'),
      analyzeItem(questions[4] as MockQuestion, 4, 'correct', 'Làm chậm'),
    ]
    const { output } = await ai.analyzeResults({
      student: { displayName: 'Minh', grade: 6, notes: {} },
      examTitle: 'Luyện tập lũy thừa',
      kind: 'practice',
      topicIds: [TOPIC],
      fit: 'hard',
      results,
    })
    expect(output.overview).toContain('Minh làm đúng 2/5 câu (40%)')
    expect(output.items.q0).toBeUndefined()
    expect(output.items.q1).toContain('Cộng cả cơ số')
    expect(output.items.q2).toContain('chưa đủ thông tin')
    expect(output.items.q3).toContain('bỏ trống')
    expect(output.items.q4).toContain('Làm chậm')
  })

  it('không khớp kịch bản riêng → dùng kịch bản mặc định', async () => {
    const results = questions.map((question, index) => analyzeItem(question, index, 'correct'))
    const { output } = await ai.analyzeResults({
      student: { displayName: 'Lan', grade: 6, notes: {} },
      examTitle: 'Luyện tập',
      kind: 'practice',
      topicIds: [TOPIC],
      fit: 'ok',
      results,
    })
    expect(output.overview).toContain('Lan làm đúng 5/5 câu (100%)')
    expect(output.patterns).toEqual([])
  })
})

function summary(overrides: Partial<ReportSummary> = {}): ReportSummary {
  return {
    displayName: 'Gia Hân',
    grade: 7,
    periodStart: Date.UTC(2026, 10, 1),
    periodEnd: Date.UTC(2026, 11, 1),
    examCount: 6,
    accuracyStart: 0.45,
    accuracyEnd: 0.72,
    filledSkills: [{ skillId: 'g6.luy-thua.so-sanh', title: 'So sánh hai lũy thừa' }],
    practicingSkills: [],
    gapSkills: [],
    skillCounts: { untested: 0, gap: 1, filling: 2, filled: 3, solid: 4 },
    plan: 'Luyện thêm bài so sánh lũy thừa',
    ...overrides,
  }
}

describe('mock: tin nhắn phụ huynh (F10)', () => {
  it('tiến bộ → mẫu "tăng", chỉ có số liệu của ReportSummary', async () => {
    const input = summary()
    const { output } = await ai.writeParentMessage({ summary: input, addressTerm: 'cô' })
    expect(output.message).toContain('tăng từ 45% lên 72%')
    expect(output.message).toContain('Gia Hân')
    expect(findUnsupportedNumbers(output.message, input)).toEqual([])
  })

  it('chưa đủ dữ liệu → mẫu mặc định, không nêu tỉ lệ', async () => {
    const input = summary({ accuracyStart: null, accuracyEnd: null, examCount: 1, plan: null })
    const { output } = await ai.writeParentMessage({
      summary: input,
      addressTerm: 'thầy',
      length: 'short',
    })
    expect(output.message).not.toContain('%')
    expect(output.message).toContain('Thầy')
    expect(output.message.length).toBeLessThanOrEqual(450)
    expect(findUnsupportedNumbers(output.message, input)).toEqual([])
  })
})

function photoQuestion(question: MockQuestion, position: number): PhotoGradeQuestion {
  return {
    id: `q${position}`,
    position,
    type: question.type,
    level: question.level,
    skillId: question.skillId,
    text: question.text,
    ...(question.choices ? { choices: question.choices } : {}),
    answer: question.answer,
    solution: question.solution,
    ...(question.distractors ? { distractors: question.distractors } : {}),
  }
}

describe('mock: chấm từ ảnh (F14)', () => {
  const questions = ['g6-lt-001', 'g6-lt-020', 'g6-lt-010'].map((id, index) =>
    photoQuestion(fixture(id), index),
  )

  it('mỗi câu một đề xuất, nhất quán với đáp án; cùng ảnh → cùng kết quả', async () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
      const request = {
        questions,
        images: [{ mediaType: 'image/jpeg' as const, dataBase64: `anh-${seed}` }],
      }
      const { output } = await ai.gradeFromPhotos(request)
      expect(output.items.map((item) => item.questionId)).toEqual(['q0', 'q1', 'q2'])
      for (const item of output.items) {
        const question = questions.find((q) => q.id === item.questionId)
        if (question?.type !== 'mcq') continue
        if (item.status === 'correct') expect(item.chosenOption).toBe(question.answer)
        if (item.status === 'wrong') expect(item.chosenOption).not.toBe(question.answer)
      }
      expect((await ai.gradeFromPhotos(request)).output).toEqual(output)
    }
  })
})

describe('mock: vẽ hình', () => {
  it('chưa có hình mẫu → lỗi tiếng Việt', async () => {
    const error = await caught(
      ai.drawFigure?.({ questionText: 'Cho tam giác $ABC$ vuông tại $A$.', gradeOfContent: 7 }) ??
        Promise.resolve(),
    )
    expect(error.message).toContain('chưa có hình')
  })
})
