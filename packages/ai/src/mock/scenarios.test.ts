/** Kiểm tra dữ liệu kịch bản mock (docs/05 §5–§7) qua đúng đường chạy của mock provider. */
import { SKILLS as ALL_SKILLS, getSkill, getSkillsByTopic } from '@dvs/curriculum'
import { loadMockData, renderTemplate } from '@dvs/mock-data'
import {
  type AddressTerm,
  type AnalyzeInput,
  type AnalyzeItem,
  type Fit,
  GenerateExamInputSchema,
  PARENT_MESSAGE_MAX,
  type ReportSummary,
} from '@dvs/shared'
import { describe, expect, it } from 'vitest'
import { findUnsupportedNumbers } from '../facts'
import { parentMessageLimit } from '../prompts'
import { examRequest } from '../testing'
import { mockAnalyze } from './analysis'
import { mockGenerateExam } from './generate'
import { mockPhotoGrade } from './photo'
import { mockParentMessage } from './report'

const data = loadMockData()
const SKILLS = getSkillsByTopic('g6.luy-thua').map((skill) => skill.id)
const FITS: Fit[] = ['easy', 'ok', 'hard']
const TERMS: AddressTerm[] = ['cô', 'thầy', 'anh', 'chị']
const LENGTHS = ['short', 'full'] as const
const PLACEHOLDER = /\{\w+\}/

interface Row {
  status?: AnalyzeItem['status']
  note?: string
  skill?: number
  type?: AnalyzeItem['type']
  level?: AnalyzeItem['level']
}

function analysisInput(rows: Row[], overrides: Partial<AnalyzeInput> = {}): AnalyzeInput {
  return {
    student: { displayName: 'Minh An', grade: 6, notes: {} },
    examTitle: 'Luyện tập lũy thừa',
    kind: 'practice',
    topicIds: ['g6.luy-thua'],
    fit: 'ok',
    results: rows.map((row, position) => ({
      questionId: `q${position}`,
      position,
      type: row.type ?? (position % 2 === 0 ? 'mcq' : 'essay'),
      level: row.level ?? 'medium',
      skillId: SKILLS[(row.skill ?? position) % SKILLS.length] as string,
      status: row.status ?? 'correct',
      ...(row.note ? { note: row.note } : {}),
    })),
    ...overrides,
  }
}

const rows = (count: number, row: Row = {}): Row[] => Array.from({ length: count }, () => row)

/** Phần cố định đầu tiên của câu kết: đủ để nhận ra kịch bản nào đã được chọn. */
function chosenScenario(input: AnalyzeInput): string | undefined {
  const { nextSuggestion } = mockAnalyze(input, data)
  return data.analyses.scenarios.find((scenario) => {
    const parts = scenario.nextSuggestion.split(PLACEHOLDER)
    return parts.every((part) => nextSuggestion.includes(part))
  })?.id
}

describe('số lượng kịch bản tối thiểu (docs/05 §5–§7)', () => {
  it('đủ kịch bản phân tích, mẫu tin nhắn, chấm ảnh và lời giải thích', () => {
    expect(data.analyses.scenarios.length).toBeGreaterThanOrEqual(24)
    expect(data.reports.templates.length).toBeGreaterThanOrEqual(12)
    expect(data.photo.scenarios.length).toBeGreaterThanOrEqual(6)
    expect(data.generation.rationales.length).toBeGreaterThanOrEqual(15)
  })
})

describe('chọn kịch bản phân tích', () => {
  const grid = FITS.flatMap((fit) =>
    [
      { band: 'low', wrong: 6 },
      { band: 'mid', wrong: 4 },
      { band: 'high', wrong: 2 },
    ].flatMap(({ band, wrong }) =>
      [true, false].map((hasNotes) => ({
        id: `${fit}-${band}-${hasNotes ? 'notes' : 'no-notes'}`,
        fit,
        wrong,
        hasNotes,
      })),
    ),
  )

  it.each(grid)('lưới chung: $id', ({ id, fit, wrong, hasNotes }) => {
    const missed = rows(wrong, { status: 'wrong' }).map((row, index) =>
      hasNotes && index === 0 ? { ...row, note: 'Cộng cả cơ số' } : row,
    )
    const input = analysisInput([...rows(10 - wrong), ...missed], { fit })
    expect(chosenScenario(input)).toBe(id)
  })

  it.each<[string, Row[], Partial<AnalyzeInput>]>([
    ['perfect', rows(5), {}],
    ['perfect-easy', rows(5), { fit: 'easy' }],
    ['none-correct', rows(5, { status: 'wrong' }), {}],
    ['many-skipped', [...rows(5), ...rows(3, { status: 'skipped' })], {}],
    ['careless-sign', [...rows(8), { status: 'wrong', note: 'Quên đổi dấu khi bỏ ngoặc' }], {}],
    ['careless-rush', [...rows(8), { status: 'wrong', note: 'Làm vội, chép nhầm đề' }], {}],
    [
      'mcq-all-wrong',
      [...rows(2, { type: 'mcq', status: 'wrong' }), ...rows(6, { type: 'essay' })],
      {},
    ],
    [
      'essay-all-wrong',
      [...rows(6, { type: 'mcq' }), ...rows(2, { type: 'essay', status: 'wrong' })],
      {},
    ],
    ['only-hard-wrong', [...rows(8), { status: 'wrong', level: 'hard' }], {}],
    [
      'repeated-skill',
      [...rows(5, { skill: 0 }), ...rows(3, { skill: 1, status: 'wrong' })],
      { fit: 'hard' },
    ],
    [
      'diagnostic-low',
      [...rows(3), ...rows(5, { status: 'wrong' })],
      { kind: 'diagnostic', fit: 'hard' },
    ],
  ])('tình huống đặc biệt: %s', (id, results, overrides) => {
    expect(chosenScenario(analysisInput(results, overrides))).toBe(id)
  })

  it('ghi chú được trích thuộc đúng kỹ năng nêu trong cùng nhận xét', () => {
    const input = analysisInput([
      ...rows(5, { skill: 0 }),
      { skill: 1, status: 'wrong' },
      { skill: 1, status: 'wrong' },
      { skill: 2, status: 'wrong', note: 'Em lấy 9 chia 3' },
    ])
    const { overview } = mockAnalyze(input, data)
    expect(overview).toContain('Em lấy 9 chia 3')
    expect(overview).toContain(getSkill(SKILLS[2] as string)?.title)
    expect(overview).not.toContain(getSkill(SKILLS[1] as string)?.title)
  })

  it('câu làm đúng có ghi chú khen thì không bị kết luận là còn yếu', () => {
    const input = analysisInput([{ note: 'Trình bày gọn' }, ...rows(4)])
    const note = mockAnalyze(input, data).items.q0
    expect(note).toContain('làm đúng')
    expect(note).toContain('Trình bày gọn')
    expect(note).not.toContain('cho chắc')
  })
})

/** Tên kỹ năng dài nhất chương trình: trường hợp xấu nhất cho giới hạn độ dài. */
const LONGEST = [...ALL_SKILLS]
  .sort((a, b) => b.title.length - a.title.length)
  .slice(0, 5)
  .map((skill) => ({ skillId: skill.id, title: skill.title }))

/** Kế hoạch thật: mọi `nextSuggestion`, đã thay tên kỹ năng dài nhất. */
const PLANS = data.analyses.scenarios.map((scenario) =>
  renderTemplate(scenario.nextSuggestion, {
    ten: 'Nguyễn Hoàng Minh An',
    lop: '9',
    ti_le: '88%',
    so_dung: '7',
    tong_cau: '8',
    chu_de: 'Lũy thừa với số mũ tự nhiên',
    ky_nang_yeu_1: LONGEST[0]?.title,
    ky_nang_yeu_2: LONGEST[1]?.title,
    ky_nang_tot: LONGEST[2]?.title,
    ghi_chu_noi_bat: 'Em cộng cả cơ số',
    so_bo_trong: '3',
  }),
)

function summary(overrides: Partial<ReportSummary> = {}): ReportSummary {
  return {
    displayName: 'Nguyễn Hoàng Minh An',
    grade: 9,
    periodStart: Date.UTC(2026, 10, 1),
    periodEnd: Date.UTC(2026, 11, 1),
    examCount: 3,
    accuracyStart: 0.5,
    accuracyEnd: 0.88,
    filledSkills: LONGEST,
    practicingSkills: LONGEST,
    gapSkills: LONGEST,
    skillCounts: { untested: 0, gap: 5, filling: 5, filled: 5, solid: 0 },
    plan: null,
    ...overrides,
  }
}

const TRENDS: Partial<ReportSummary>[] = [
  { accuracyStart: 0.5, accuracyEnd: 0.88 },
  { accuracyStart: 0.88, accuracyEnd: 0.5 },
  { accuracyStart: 0.62, accuracyEnd: 0.62 },
  { accuracyStart: null, accuracyEnd: null, examCount: 1 },
]

describe('mẫu tin nhắn phụ huynh', () => {
  const months = Array.from({ length: 12 }, (_, month) => Date.UTC(2026, month, 10))

  it.each(TERMS)(
    'xưng "%s": mọi tháng, xu hướng, độ dài và kế hoạch đều ra tin hợp lệ, đủ ngắn, không bịa số',
    (addressTerm) => {
      for (const periodEnd of months) {
        for (const trend of TRENDS) {
          for (const plan of [null, ...PLANS]) {
            for (const length of LENGTHS) {
              const input = summary({ ...trend, periodEnd, plan })
              const { message } = mockParentMessage({ summary: input, addressTerm, length }, data)
              expect(message.length).toBeLessThanOrEqual(parentMessageLimit(length))
              expect(message).not.toMatch(PLACEHOLDER)
              expect(findUnsupportedNumbers(message, input)).toEqual([])
            }
          }
        }
      }
      expect(parentMessageLimit('full')).toBe(PARENT_MESSAGE_MAX)
    },
  )

  it('kế hoạch gọi học sinh theo cách xưng hô, không đụng chữ "xem", "đem"', () => {
    const plan = 'Em xem lại bài cũ. Cho em làm ba câu dễ.'
    const message = (addressTerm: AddressTerm) =>
      mockParentMessage({ summary: summary({ plan }), addressTerm, length: 'full' }, data).message
    expect(message('cô')).toContain('Con xem lại bài cũ. Cho con làm ba câu dễ.')
    expect(message('chị')).toContain('Bạn xem lại bài cũ. Cho bạn làm ba câu dễ.')
  })
})

describe('kịch bản chấm ảnh', () => {
  const questions = data.questions
    .filter((question) => question.topicId === 'g6.luy-thua')
    .slice(0, 12)
    .map((question, position) => ({
      id: question.id,
      position,
      type: question.type,
      level: question.level,
      skillId: question.skillId,
      text: question.text,
      ...(question.choices ? { choices: question.choices } : {}),
      answer: question.answer,
      solution: question.solution,
      ...(question.distractors ? { distractors: question.distractors } : {}),
    }))

  it.each(data.photo.scenarios.map((scenario) => [scenario.id, scenario] as const))(
    '%s: mỗi câu một đề xuất, không còn biến chưa thay',
    (_id, scenario) => {
      const only = { ...data, photo: { ...data.photo, scenarios: [scenario] } }
      const { items } = mockPhotoGrade(
        { questions, images: [{ mediaType: 'image/jpeg', dataBase64: 'anh' }] },
        only,
      )
      expect(items).toHaveLength(questions.length)
      expect(JSON.stringify(items)).not.toMatch(PLACEHOLDER)
    },
  )
})

describe('lời giải thích khi soạn đề', () => {
  const directions = [
    ['luyện tập giảm độ khó', { kind: 'practice', suggestionShift: -1 }],
    ['luyện tập giữ độ khó', { kind: 'practice', suggestionShift: 0 }],
    ['luyện tập tăng độ khó', { kind: 'practice', suggestionShift: 1 }],
    ['kiểm tra đầu vào', { kind: 'diagnostic' }],
  ] as const

  it.each(directions)('%s: 1–3 ý, không ý nào trùng khía cạnh', async (_name, overrides) => {
    const { output } = await mockGenerateExam(
      GenerateExamInputSchema.parse(
        examRequest({
          ...overrides,
          focusText: 'so sánh lũy thừa',
          gapSkillIds: SKILLS.slice(0, 2),
          historyDigest: 'Đề gần nhất đúng 3/8 câu.',
        }),
      ),
      { deep: false },
      { data, latencyMs: 0, now: () => Date.UTC(2026, 11, 22) },
    )
    expect(output.rationale.length).toBeGreaterThanOrEqual(1)
    expect(output.rationale.length).toBeLessThanOrEqual(3)
    expect(output.rationale.join(' ')).not.toMatch(PLACEHOLDER)
    const aspects = output.rationale.map(
      (line) =>
        data.generation.rationales.find((rule) =>
          rule.text.split(PLACEHOLDER).every((part) => line.includes(part)),
        )?.aspect ?? line,
    )
    expect(new Set(aspects).size).toBe(aspects.length)
  })
})
