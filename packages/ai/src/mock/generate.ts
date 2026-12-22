/**
 * Soạn đề ở chế độ mock (docs/05 §9): chọn câu trong kho mẫu bằng `pickQuestions` (hạt giống
 * `hash(studentId + ngày)`), sinh tiêu đề và lời giải thích từ `generation/rationales.yaml`,
 * giả lập độ trễ chia đều cho từng câu kèm tiến độ.
 */
import { getSkill } from '@dvs/curriculum'
import {
  canRender,
  type Direction,
  type GenerationLine,
  hashString,
  joinVietnamese,
  type MockData,
  type MockQuestion,
  pickQuestions,
  renderTemplate,
  type TemplateVars,
  vietnamDayKey,
} from '@dvs/mock-data'
import {
  GeneratedExamSchema,
  type GeneratedQuestion,
  type GenerateExamInput,
  mixTotal,
} from '@dvs/shared'
import { compact, contentLabel, hasNotes } from '../prompts/common'
import { sleep } from '../sleep'
import { AiError, type GenerateExamOptions, type GenerateExamResult } from '../types'
import { mockUsage, rankMatching } from './common'

const RATIONALE_MAX_LINES = 3
const FOCUS_TEXT_MAX = 80
const GAP_SKILLS_SHOWN = 3
const NOTE_TEXT_MAX = 80
/** Giữ tiêu đề đề dưới 200 ký tự. */
const TOPIC_TEXT_MAX = 150

export interface MockGenerateDeps {
  data: MockData
  latencyMs: number
  now: () => number
}

function direction(shift: number | undefined): Direction {
  if (shift === undefined || shift === 0) return 'same'
  return shift < 0 ? 'easier' : 'harder'
}

function generationVars(input: GenerateExamInput, count: number): TemplateVars {
  const gapTitles = input.gapSkillIds.slice(0, GAP_SKILLS_SHOWN).flatMap((id) => {
    const skill = getSkill(id)
    return skill ? [skill.title] : []
  })
  const notes = input.student.notes
  return {
    chu_de: compact(contentLabel(input.topicIds, input.customTopic), TOPIC_TEXT_MAX),
    lop: String(input.gradeOfContent),
    so_cau: String(count),
    tap_trung: input.focusText ? compact(input.focusText, FOCUS_TEXT_MAX) : undefined,
    ky_nang_hong: gapTitles.length > 0 ? joinVietnamese(gapTitles) : undefined,
    muc_ghi_chu: notes.level ? compact(notes.level, NOTE_TEXT_MAX) : undefined,
    loi_hay_mac: notes.commonMistakes ? compact(notes.commonMistakes, NOTE_TEXT_MAX) : undefined,
  }
}

function lineMatcher(input: GenerateExamInput, vars: TemplateVars) {
  const facts = {
    kind: input.kind,
    direction: direction(input.suggestionShift),
    hasFocus: Boolean(input.focusText),
    hasNotes: hasNotes(input.student.notes),
    hasGaps: input.gapSkillIds.length > 0,
    hasHistory: Boolean(input.historyDigest),
  }
  return (line: GenerationLine) =>
    Object.entries(line.when).every(
      ([key, value]) => value === undefined || facts[key as keyof typeof facts] === value,
    ) && canRender(line.text, vars)
}

/** Mỗi khía cạnh chỉ giữ dòng đầu tiên (cụ thể nhất) để các ý không lặp nhau. */
function onePerAspect(lines: readonly GenerationLine[]): GenerationLine[] {
  const seen = new Set<string>()
  return lines.filter((line) => {
    if (line.aspect === undefined) return true
    if (seen.has(line.aspect)) return false
    seen.add(line.aspect)
    return true
  })
}

function toGenerated(question: MockQuestion): GeneratedQuestion {
  return {
    type: question.type,
    level: question.level,
    skillId: question.skillId,
    target: question.target,
    text: question.text,
    ...(question.choices ? { choices: question.choices } : {}),
    answer: question.answer,
    solution: question.solution,
    ...(question.distractors ? { distractors: question.distractors } : {}),
    sourceId: question.id,
  }
}

/** Chờ đủ độ trễ giả lập, báo tiến độ sau mỗi câu. */
async function simulateProgress(
  done: number,
  total: number,
  latencyMs: number,
  options: GenerateExamOptions,
): Promise<void> {
  options.onProgress?.(0, total)
  const perQuestion = done > 0 ? latencyMs / done : 0
  for (let index = 1; index <= done; index += 1) {
    await sleep(perQuestion, options.signal)
    options.onProgress?.(index, total)
  }
}

export async function mockGenerateExam(
  input: GenerateExamInput,
  options: GenerateExamOptions,
  deps: MockGenerateDeps,
): Promise<GenerateExamResult> {
  const picked = pickQuestions(deps.data.questions, {
    grade: input.gradeOfContent,
    topicIds: input.topicIds,
    skillIds: input.skillIds,
    gapSkillIds: input.gapSkillIds,
    mix: input.mix,
    focusText: input.focusText,
    recent: input.recentQuestions,
    spreadSkills: input.kind === 'diagnostic',
    seed: hashString(`${input.studentId}|${vietnamDayKey(deps.now())}`),
  })
  if (picked.questions.length === 0) {
    throw new AiError('unknown', {
      message:
        'Kho dữ liệu mẫu chưa có câu phù hợp với yêu cầu này. Thử chọn chủ đề khác hoặc thêm API key để dùng AI thật.',
    })
  }
  const total = mixTotal(input.mix)
  await simulateProgress(picked.questions.length, total, deps.latencyMs, options)

  const vars = generationVars(input, picked.questions.length)
  const matches = lineMatcher(input, vars)
  const { titles, rationales } = deps.data.generation
  const title = rankMatching(titles, matches)[0]
  const rationale = onePerAspect(rankMatching(rationales, matches))
    .slice(0, RATIONALE_MAX_LINES)
    .map((line) => renderTemplate(line.text, vars))
  const output = GeneratedExamSchema.parse({
    title: title ? renderTemplate(title.text, vars) : `Đề luyện ${vars.chu_de}`,
    rationale,
    questions: picked.questions.map(toGenerated),
  })
  return { output, usage: mockUsage(), trimmed: 0, missing: mixTotal(picked.missing) }
}
