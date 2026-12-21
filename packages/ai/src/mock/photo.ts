/**
 * Chấm bài từ ảnh ở chế độ mock (F14, docs/05 §7): chọn ngẫu nhiên (ổn định theo ảnh) một kịch bản
 * phù hợp, áp quy tắc mặc định cho mọi câu và quy tắc riêng cho câu được chọn.
 */
import { getError, getErrorsBySkill, getSkill } from '@dvs/curriculum'
import {
  canRender,
  createRng,
  hashString,
  type MockData,
  type PhotoItemRule,
  type PhotoScenario,
  type PhotoSelector,
  pickWeighted,
  renderTemplate,
  type TemplateVars,
} from '@dvs/mock-data'
import {
  type ChoiceLetter,
  ERROR_ID_PATTERN,
  type PhotoGradeInput,
  type PhotoGradeItem,
  type PhotoGradeOutput,
  PhotoGradeOutputSchema,
  type PhotoGradeQuestion,
} from '@dvs/shared'
import { AiError } from '../types'
import { wrongLetter } from './common'

const LEVEL_RANK = { easy: 0, medium: 1, hard: 2 } as const
const IMAGE_SEED_PREFIX = 64

function imageSeed(input: PhotoGradeInput): number {
  const key = input.images
    .map((image) => `${image.dataBase64.length}:${image.dataBase64.slice(0, IMAGE_SEED_PREFIX)}`)
    .join('|')
  return hashString(key)
}

function eligible(scenario: PhotoScenario, questions: readonly PhotoGradeQuestion[]): boolean {
  const { when } = scenario
  return (
    (!when.needsMcq || questions.some((question) => question.type === 'mcq')) &&
    (!when.needsEssay || questions.some((question) => question.type === 'essay')) &&
    (when.minQuestions === undefined || questions.length >= when.minQuestions)
  )
}

function selectQuestion(
  selector: PhotoSelector,
  questions: readonly PhotoGradeQuestion[],
): PhotoGradeQuestion | undefined {
  const mcq = questions.filter((question) => question.type === 'mcq')
  const essay = questions.filter((question) => question.type === 'essay')
  switch (selector) {
    case 'first':
      return questions[0]
    case 'last':
      return questions.at(-1)
    case 'firstMcq':
      return mcq[0]
    case 'lastMcq':
      return mcq.at(-1)
    case 'firstEssay':
      return essay[0]
    case 'lastEssay':
      return essay.at(-1)
    case 'hardest':
      return [...questions].sort((a, b) => LEVEL_RANK[b.level] - LEVEL_RANK[a.level])[0]
  }
}

function errorLabel(value: string | null | undefined): string | undefined {
  if (!value) return undefined
  return ERROR_ID_PATTERN.test(value) ? getError(value)?.label : value
}

function chosenOption(question: PhotoGradeQuestion, rule: PhotoItemRule): ChoiceLetter | undefined {
  if (question.type !== 'mcq' || rule.status === 'skipped') return undefined
  const correct = rule.status === 'correct' || rule.choose === 'answer'
  return (correct ? question.answer : wrongLetter(question)) as ChoiceLetter
}

function gradeItem(question: PhotoGradeQuestion, rule: PhotoItemRule): PhotoGradeItem {
  const chosen = chosenOption(question, rule)
  const loi =
    chosen && chosen !== question.answer
      ? errorLabel(question.distractors?.[chosen])
      : getErrorsBySkill(question.skillId)[0]?.label
  const vars: TemplateVars = {
    cau: String(question.position + 1),
    dap_an: question.answer,
    phuong_an: chosen,
    loi,
    ky_nang: getSkill(question.skillId)?.title ?? question.skillId,
  }
  const render = (text: string | undefined) =>
    text !== undefined && canRender(text, vars) ? renderTemplate(text, vars) : undefined
  const wrongStep = rule.status === 'wrong' ? render(rule.wrongStep) : undefined
  const reason = render(rule.reason)
  return {
    questionId: question.id,
    status: rule.status,
    ...(chosen ? { chosenOption: chosen } : {}),
    ...(wrongStep ? { wrongStep } : {}),
    ...(reason ? { reason } : {}),
    confidence: rule.confidence,
  }
}

export function mockPhotoGrade(input: PhotoGradeInput, data: MockData): PhotoGradeOutput {
  const questions = [...input.questions].sort((a, b) => a.position - b.position)
  const candidates = data.photo.scenarios.filter((scenario) => eligible(scenario, questions))
  const scenario = pickWeighted(candidates, (item) => item.weight, createRng(imageSeed(input)))
  if (!scenario) throw new AiError('unknown', { detail: 'Dữ liệu mẫu thiếu kịch bản chấm ảnh.' })
  const overrides = new Map<string, PhotoItemRule>()
  for (const { select, ...rule } of scenario.overrides) {
    const target = selectQuestion(select, questions)
    if (target && !overrides.has(target.id)) overrides.set(target.id, rule)
  }
  const items = questions.map((question) =>
    gradeItem(question, overrides.get(question.id) ?? scenario.default),
  )
  return PhotoGradeOutputSchema.parse({ items })
}
