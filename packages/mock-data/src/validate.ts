/**
 * Kiểm tra dữ liệu mẫu ngoài schema (docs/05 §1, §4): mã kỹ năng/lỗi có trong chương trình,
 * phương án nhiễu đầy đủ, biến trong mẫu câu hợp lệ, có kịch bản mặc định, và (tùy chọn) độ phủ.
 */
import { getError, getSkill, getSkillsByTopic, getTopic, getTopicsByGrade } from '@dvs/curriculum'
import {
  type ChoiceLetter,
  ChoiceLetterSchema,
  ERROR_ID_PATTERN,
  type Grade,
  type Level,
  type QuestionType,
} from '@dvs/shared'
import type { FixtureIssue, MockData, MockQuestion } from './loader'
import { templateVariables } from './render'
import {
  ANALYSIS_ALWAYS,
  ANALYSIS_VARIABLES,
  GENERATION_ALWAYS,
  GENERATION_VARIABLES,
  ITEM_ALWAYS,
  ITEM_VARIABLES,
  PHOTO_ALWAYS,
  PHOTO_VARIABLES,
  REPORT_ALWAYS,
  REPORT_VARIABLES,
} from './schemas'

const LEVELS: readonly Level[] = ['easy', 'medium', 'hard']
const TYPES: readonly QuestionType[] = ['mcq', 'essay']
const LETTERS: readonly ChoiceLetter[] = ['A', 'B', 'C', 'D']
const ALL_GRADES: readonly Grade[] = [6, 7, 8, 9]

/** Ngưỡng độ phủ (docs/05 §4). */
export const COVERAGE_RULES = {
  minPerTopic: 12,
  minPerFocusTopic: 20,
  minPerCombo: 2,
  minPerSkill: 2,
  minTargetRatio: 0.3,
  mismatchPerGrade: 2,
  minTotalAllGrades: 400,
  minFiguresAllGrades: 10,
} as const

/** Chủ đề trọng tâm cần ≥ 20 câu (PROGRESS bước 6, 7). */
export const FOCUS_TOPIC_IDS: ReadonlySet<string> = new Set([
  'g6.luy-thua',
  'g6.phan-so',
  'g6.so-nguyen',
  'g6.tinh-chia-het',
  'g7.so-huu-ti',
  'g7.tam-giac-bang-nhau',
  'g7.bieu-thuc-dai-so',
  'g7.da-thuc-mot-bien',
  'g8.hang-dang-thuc',
  'g8.phan-thuc',
  'g8.phuong-trinh-bac-nhat',
  'g8.tam-giac-dong-dang',
  'g9.can-thuc',
  'g9.he-phuong-trinh',
  'g9.phuong-trinh-bac-hai',
  'g9.duong-tron',
  'g9.goc-voi-duong-tron',
])

export interface ValidateOptions {
  /** Các lớp cần kiểm tra độ phủ; rỗng/không truyền = không kiểm tra. */
  coverageGrades?: readonly Grade[]
}

export interface MockStats {
  questions: number
  byGrade: Record<Grade, number>
  byTopic: Record<string, number>
  withTarget: number
  mismatch: number
  figures: number
  analysisScenarios: number
  reportTemplates: number
  photoScenarios: number
  rationales: number
}

export interface ValidationReport {
  errors: FixtureIssue[]
  warnings: FixtureIssue[]
  stats: MockStats
}

const ANALYSIS_FILE = 'analyses/scenarios.yaml'
const REPORT_FILE = 'reports/templates.yaml'
const PHOTO_FILE = 'photo-grading/scenarios.yaml'
const GENERATION_FILE = 'generation/rationales.yaml'

interface Sink {
  error: (file: string, path: string, message: string) => void
  warn: (file: string, path: string, message: string) => void
}

function questionPath(question: MockQuestion, field?: string): string {
  return field ? `${question.id}.${field}` : question.id
}

function checkQuestion(question: MockQuestion, sink: Sink): void {
  const { file } = question
  const topic = getTopic(question.topicId)
  if (!topic) {
    sink.error(file, 'topicId', `Chủ đề ${question.topicId} không có trong chương trình.`)
  } else if (topic.grade !== question.grade) {
    sink.error(file, 'grade', `Chủ đề ${topic.id} thuộc lớp ${topic.grade}.`)
  }

  const skill = getSkill(question.skillId)
  if (!skill) {
    sink.error(
      file,
      questionPath(question, 'skillId'),
      `Kỹ năng ${question.skillId} không tồn tại.`,
    )
  } else if (skill.topicId !== question.topicId) {
    sink.error(
      file,
      questionPath(question, 'skillId'),
      `Kỹ năng ${skill.id} không thuộc chủ đề ${question.topicId}.`,
    )
  }

  if (question.type === 'mcq') checkDistractors(question, sink)
  checkVerifyFlags(question, sink)
}

function checkDistractors(question: MockQuestion, sink: Sink): void {
  const { file } = question
  for (const letter of LETTERS) {
    if (letter === question.answer) continue
    const path = questionPath(question, `distractors.${letter}`)
    const value = question.distractors?.[letter]
    if (value === undefined) {
      sink.error(file, path, 'Phương án sai cần ghi mã lỗi thường gặp (hoặc null).')
      continue
    }
    if (value === null) continue
    if (!ERROR_ID_PATTERN.test(value) || !getError(value)) {
      sink.error(file, path, `Mã lỗi ${value} không có trong kho lỗi.`)
    } else if (!value.startsWith(`${question.topicId}.err.`)) {
      sink.warn(file, path, `Mã lỗi ${value} thuộc chủ đề khác.`)
    }
  }
}

function checkVerifyFlags(question: MockQuestion, sink: Sink): void {
  const { file } = question
  const path = questionPath(question, 'mockVerifyAnswer')
  if (!question.mockVerifyMismatch) {
    if (question.mockVerifyAnswer !== undefined) {
      sink.warn(file, path, 'Chỉ dùng khi mockVerifyMismatch: true.')
    }
    return
  }
  if (question.type === 'essay' && question.mockVerifyAnswer === undefined) {
    sink.error(file, path, 'Câu tự luận có mockVerifyMismatch cần mockVerifyAnswer.')
  }
  if (question.type === 'mcq' && question.mockVerifyAnswer !== undefined) {
    const letter = ChoiceLetterSchema.safeParse(question.mockVerifyAnswer)
    if (!letter.success || letter.data === question.answer) {
      sink.error(file, path, 'Phải là một chữ cái A–D khác đáp án đúng.')
    }
  }
}

function checkQuestions(data: MockData, sink: Sink): void {
  const seen = new Map<string, string>()
  for (const question of data.questions) {
    const first = seen.get(question.id)
    if (first) sink.error(question.file, question.id, `Mã câu trùng với ${first}.`)
    else seen.set(question.id, question.file)
    checkQuestion(question, sink)
    if (question.figureId && !data.figureById.has(question.figureId)) {
      sink.error(question.file, questionPath(question, 'figureId'), 'Không có hình với mã này.')
    }
  }
  for (const figure of data.figures) {
    checkFigureSvg(figure, sink)
    const question = data.questionById.get(figure.questionId)
    if (!question) sink.error('figures', figure.id, `Không có câu ${figure.questionId}.`)
    else if (question.figureId !== figure.id) {
      sink.warn(
        'figures',
        figure.id,
        `Câu ${figure.questionId} chưa khai báo figureId: ${figure.id}.`,
      )
    }
  }
}

/** Hình mẫu chỉ được dùng các thẻ vẽ cơ bản (không script, không tham chiếu ra ngoài). */
const SVG_TAGS: ReadonlySet<string> = new Set(['svg', 'line', 'circle', 'path', 'polygon', 'text'])
const SVG_UNSAFE_ATTRIBUTE = /\s(on\w+|(xlink:)?href|style)\s*=|url\s*\(/i

function checkFigureSvg(figure: MockData['figures'][number], sink: Sink): void {
  const { id, svg } = figure
  const report = (message: string) => sink.error('figures', id, message)
  const tags = [...svg.matchAll(/<\s*\/?\s*([a-zA-Z][\w:-]*)/g)].map((match) => match[1] ?? '')
  const forbidden = [...new Set(tags.filter((tag) => !SVG_TAGS.has(tag)))]
  if (forbidden.length > 0) report(`Thẻ không được phép: ${forbidden.join(', ')}.`)
  if (SVG_UNSAFE_ATTRIBUTE.test(svg)) report('Không được có sự kiện, style hay liên kết ngoài.')
  if (!/<svg\b[^>]*\sviewBox=/.test(svg)) report('Thiếu viewBox.')
  if (!/<svg\b[^>]*\saria-label="[^"]+"/.test(svg)) report('Thiếu aria-label mô tả hình.')
}

function checkVariables(
  file: string,
  path: string,
  template: string,
  allowed: readonly string[],
  sink: Sink,
): void {
  for (const name of templateVariables(template)) {
    if (!allowed.includes(name)) sink.error(file, path, `Biến {${name}} không được hỗ trợ.`)
  }
}

function usesOnly(template: string, always: readonly string[]): boolean {
  return templateVariables(template).every((name) => always.includes(name))
}

function checkAnalyses(data: MockData, sink: Sink): void {
  const { itemNotes, scenarios } = data.analyses
  for (const [key, text] of Object.entries(itemNotes)) {
    checkVariables(ANALYSIS_FILE, `itemNotes.${key}`, text, ITEM_VARIABLES, sink)
  }
  for (const key of ['noNote', 'skipped'] as const) {
    if (!usesOnly(itemNotes[key], ITEM_ALWAYS)) {
      sink.error(ANALYSIS_FILE, `itemNotes.${key}`, 'Chỉ được dùng biến luôn có giá trị.')
    }
  }
  const ids = new Set<string>()
  for (const scenario of scenarios) {
    if (ids.has(scenario.id)) sink.error(ANALYSIS_FILE, scenario.id, 'Mã kịch bản trùng.')
    ids.add(scenario.id)
    const texts = [scenario.overview, scenario.nextSuggestion, ...scenario.patterns]
    for (const text of texts)
      checkVariables(ANALYSIS_FILE, scenario.id, text, ANALYSIS_VARIABLES, sink)
    if (scenario.itemNote) {
      checkVariables(
        ANALYSIS_FILE,
        `${scenario.id}.itemNote`,
        scenario.itemNote,
        ITEM_VARIABLES,
        sink,
      )
    }
  }
  const fallback = scenarios.some(
    (scenario) =>
      Object.keys(scenario.when).length === 0 &&
      [scenario.overview, scenario.nextSuggestion, ...scenario.patterns].every((text) =>
        usesOnly(text, ANALYSIS_ALWAYS),
      ),
  )
  if (!fallback) {
    sink.error(
      ANALYSIS_FILE,
      'scenarios',
      'Cần một kịch bản mặc định (when rỗng, chỉ dùng biến luôn có).',
    )
  }
}

/** Chữ số nằm ngoài biến: tin nhắn phụ huynh không được tự đặt ra số liệu (F10). */
function hasLiteralDigits(template: string): boolean {
  const withoutVariables = templateVariables(template).reduce(
    (text, name) => text.replaceAll(`{${name}}`, ''),
    template,
  )
  return /\d/.test(withoutVariables)
}

function checkReports(data: MockData, sink: Sink): void {
  const ids = new Set<string>()
  for (const template of data.reports.templates) {
    if (ids.has(template.id)) sink.error(REPORT_FILE, template.id, 'Mã mẫu trùng.')
    ids.add(template.id)
    checkVariables(REPORT_FILE, template.id, template.text, REPORT_VARIABLES, sink)
    if (hasLiteralDigits(template.text)) {
      sink.error(REPORT_FILE, template.id, 'Không được ghi số trực tiếp; số liệu phải lấy từ biến.')
    }
  }
  for (const length of ['short', 'full'] as const) {
    const fallback = data.reports.templates.some(
      (template) =>
        template.length === length &&
        template.addressTerms === undefined &&
        Object.keys(template.when).length === 0 &&
        usesOnly(template.text, REPORT_ALWAYS),
    )
    if (!fallback) {
      sink.error(REPORT_FILE, 'templates', `Cần một mẫu mặc định độ dài "${length}".`)
    }
  }
}

function checkPhoto(data: MockData, sink: Sink): void {
  for (const scenario of data.photo.scenarios) {
    const rules = [scenario.default, ...scenario.overrides]
    for (const rule of rules) {
      for (const text of [rule.wrongStep, rule.reason]) {
        if (text) checkVariables(PHOTO_FILE, scenario.id, text, PHOTO_VARIABLES, sink)
      }
    }
  }
  const fallback = data.photo.scenarios.some(
    (scenario) =>
      Object.keys(scenario.when).length === 0 &&
      [scenario.default.wrongStep, scenario.default.reason].every(
        (text) => text === undefined || usesOnly(text, PHOTO_ALWAYS),
      ),
  )
  if (!fallback) sink.error(PHOTO_FILE, 'scenarios', 'Cần một kịch bản mặc định (when rỗng).')
}

function checkGeneration(data: MockData, sink: Sink): void {
  for (const key of ['titles', 'rationales'] as const) {
    const lines = data.generation[key]
    for (const line of lines) {
      checkVariables(GENERATION_FILE, `${key}.${line.id}`, line.text, GENERATION_VARIABLES, sink)
    }
    const fallback = lines.some(
      (line) => Object.keys(line.when).length === 0 && usesOnly(line.text, GENERATION_ALWAYS),
    )
    if (!fallback) sink.error(GENERATION_FILE, key, 'Cần một dòng mặc định (when rỗng).')
  }
}

function checkCoverage(data: MockData, grades: readonly Grade[], sink: Sink): void {
  const covered = data.questions.filter((question) => grades.includes(question.grade))
  for (const grade of grades) {
    for (const topic of getTopicsByGrade(grade)) {
      const file = `exams/g${grade}/${topic.id.split('.')[1]}.yaml`
      const questions = covered.filter((question) => question.topicId === topic.id)
      const minimum = FOCUS_TOPIC_IDS.has(topic.id)
        ? COVERAGE_RULES.minPerFocusTopic
        : COVERAGE_RULES.minPerTopic
      if (questions.length < minimum) {
        sink.error(file, topic.id, `Cần ≥ ${minimum} câu, hiện có ${questions.length}.`)
      }
      for (const type of TYPES) {
        for (const level of LEVELS) {
          const count = questions.filter((q) => q.type === type && q.level === level).length
          if (count < COVERAGE_RULES.minPerCombo) {
            sink.error(
              file,
              `${type}/${level}`,
              `Cần ≥ ${COVERAGE_RULES.minPerCombo} câu, có ${count}.`,
            )
          }
        }
      }
      for (const skill of getSkillsByTopic(topic.id)) {
        const count = questions.filter((question) => question.skillId === skill.id).length
        if (count < COVERAGE_RULES.minPerSkill) {
          sink.error(
            file,
            skill.id,
            `Kỹ năng cần ≥ ${COVERAGE_RULES.minPerSkill} câu, có ${count}.`,
          )
        }
      }
    }
    const mismatch = covered.filter((q) => q.grade === grade && q.mockVerifyMismatch).length
    if (mismatch !== COVERAGE_RULES.mismatchPerGrade) {
      sink.error(
        `exams/g${grade}`,
        'mockVerifyMismatch',
        `Cần đúng ${COVERAGE_RULES.mismatchPerGrade} câu, có ${mismatch}.`,
      )
    }
  }
  const withTarget = covered.filter((question) => question.target !== null).length
  if (covered.length > 0 && withTarget / covered.length < COVERAGE_RULES.minTargetRatio) {
    sink.error('exams', 'target', `Cần ≥ 30% câu có target, hiện ${withTarget}/${covered.length}.`)
  }
  if (ALL_GRADES.every((grade) => grades.includes(grade))) {
    if (data.questions.length < COVERAGE_RULES.minTotalAllGrades) {
      sink.error(
        'exams',
        '',
        `Cần ≥ ${COVERAGE_RULES.minTotalAllGrades} câu, có ${data.questions.length}.`,
      )
    }
    if (data.figures.length < COVERAGE_RULES.minFiguresAllGrades) {
      sink.error(
        'figures',
        '',
        `Cần ≥ ${COVERAGE_RULES.minFiguresAllGrades} hình, có ${data.figures.length}.`,
      )
    }
  }
}

function collectStats(data: MockData): MockStats {
  const byGrade: Record<Grade, number> = { 6: 0, 7: 0, 8: 0, 9: 0 }
  const byTopic: Record<string, number> = {}
  for (const question of data.questions) {
    byGrade[question.grade] += 1
    byTopic[question.topicId] = (byTopic[question.topicId] ?? 0) + 1
  }
  return {
    questions: data.questions.length,
    byGrade,
    byTopic,
    withTarget: data.questions.filter((question) => question.target !== null).length,
    mismatch: data.questions.filter((question) => question.mockVerifyMismatch).length,
    figures: data.figures.length,
    analysisScenarios: data.analyses.scenarios.length,
    reportTemplates: data.reports.templates.length,
    photoScenarios: data.photo.scenarios.length,
    rationales: data.generation.rationales.length,
  }
}

/** Kiểm tra nghiệp vụ toàn bộ dữ liệu mẫu đã qua schema. */
export function validateMockData(data: MockData, options: ValidateOptions = {}): ValidationReport {
  const errors: FixtureIssue[] = []
  const warnings: FixtureIssue[] = []
  const sink: Sink = {
    error: (file, path, message) => errors.push({ file, path, message }),
    warn: (file, path, message) => warnings.push({ file, path, message }),
  }
  checkQuestions(data, sink)
  checkAnalyses(data, sink)
  checkReports(data, sink)
  checkPhoto(data, sink)
  checkGeneration(data, sink)
  if (options.coverageGrades && options.coverageGrades.length > 0) {
    checkCoverage(data, options.coverageGrades, sink)
  }
  return { errors, warnings, stats: collectStats(data) }
}
