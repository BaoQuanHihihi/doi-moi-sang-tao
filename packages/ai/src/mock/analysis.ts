/**
 * Phân tích lỗi ở chế độ mock (F08, docs/05 §5): chọn kịch bản khớp nhất theo độ vừa sức, tỉ lệ đúng,
 * ghi chú…, rồi thay biến bằng số liệu thật của bài làm. Câu sai không ghi chú → nói rõ chưa đủ thông tin.
 */
import { getSkill } from '@dvs/curriculum'
import {
  type AnalysisScenario,
  type AnalysisWhen,
  canRender,
  type MockData,
  renderTemplate,
  type TemplateVars,
} from '@dvs/mock-data'
import {
  type AnalysisOutput,
  AnalysisOutputSchema,
  type AnalyzeInput,
  type AnalyzeItem,
} from '@dvs/shared'
import { formatPercent } from '../facts'
import { compact, levelLabel, topicTitles } from '../prompts/common'
import { AiError } from '../types'
import { rankMatching } from './common'

const NOTE_TEXT_MAX = 80
const SECONDS_PER_MINUTE = 60

interface AnalysisFacts {
  total: number
  correct: number
  accuracy: number
  skipped: number
  hasNotes: boolean
  mcqAllWrong: boolean
  essayAllWrong: boolean
  onlyHardWrong: boolean
  /** Số câu chưa đúng của kỹ năng bị sai nhiều nhất. */
  sameSkillMissed: number
  /** Ghi chú và nhãn lỗi của các câu sai, chữ thường, để dò từ khóa. */
  wrongNotes: readonly string[]
}

const isMissed = (item: AnalyzeItem) => item.status !== 'correct'

function allMissed(items: readonly AnalyzeItem[]): boolean {
  return items.length > 0 && items.every(isMissed)
}

function countBy<T>(items: readonly T[], keyOf: (item: T) => string): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of items) counts.set(keyOf(item), (counts.get(keyOf(item)) ?? 0) + 1)
  return counts
}

function mentionsAny(texts: readonly string[], keywords: readonly string[]): boolean {
  return keywords.some((keyword) => texts.some((text) => text.includes(keyword.toLowerCase())))
}

function analysisFacts(input: AnalyzeInput): AnalysisFacts {
  const { results } = input
  const correct = results.filter((item) => item.status === 'correct').length
  const missed = results.filter(isMissed)
  const missedBySkill = [...countBy(missed, (item) => item.skillId).values()]
  return {
    total: results.length,
    correct,
    accuracy: correct / results.length,
    skipped: results.filter((item) => item.status === 'skipped').length,
    hasNotes: results.some((item) => Boolean(item.note)),
    mcqAllWrong: allMissed(results.filter((item) => item.type === 'mcq')),
    essayAllWrong: allMissed(results.filter((item) => item.type === 'essay')),
    onlyHardWrong: missed.length > 0 && missed.every((item) => item.level === 'hard'),
    sameSkillMissed: Math.max(0, ...missedBySkill),
    wrongNotes: results
      .filter((item) => item.status === 'wrong')
      .flatMap((item) => [item.note, item.errorLabel])
      .filter((text): text is string => Boolean(text))
      .map((text) => text.toLowerCase()),
  }
}

function whenMatches(when: AnalysisWhen, input: AnalyzeInput, facts: AnalysisFacts): boolean {
  const checks = [
    when.fit === undefined || when.fit === input.fit,
    when.kind === undefined || when.kind === input.kind,
    when.accuracyMin === undefined || facts.accuracy >= when.accuracyMin,
    when.accuracyMax === undefined || facts.accuracy <= when.accuracyMax,
    when.hasNotes === undefined || when.hasNotes === facts.hasNotes,
    when.skippedMin === undefined || facts.skipped >= when.skippedMin,
    when.mcqAllWrong === undefined || when.mcqAllWrong === facts.mcqAllWrong,
    when.essayAllWrong === undefined || when.essayAllWrong === facts.essayAllWrong,
    when.onlyHardWrong === undefined || when.onlyHardWrong === facts.onlyHardWrong,
    when.sameSkillMissedMin === undefined || facts.sameSkillMissed >= when.sameSkillMissedMin,
    when.noteKeywords === undefined || mentionsAny(facts.wrongNotes, when.noteKeywords),
  ]
  return checks.every(Boolean)
}

function skillTitle(item: AnalyzeItem): string {
  return item.skillTitle ?? getSkill(item.skillId)?.title ?? item.skillId
}

/**
 * Kỹ năng theo số câu chưa đúng (nhiều nhất trước). Nếu gia sư có ghi chú thì kỹ năng có ghi chú đứng
 * trước, để `{ky_nang_yeu_1}` và `{ghi_chu_noi_bat}` trong cùng một câu luôn nói về một chỗ.
 */
function weakSkills(results: readonly AnalyzeItem[]): string[] {
  const missed = results.filter(isMissed)
  const noted = new Set(missed.filter((item) => item.note).map(skillTitle))
  return [...countBy(missed, skillTitle).entries()]
    .sort((a, b) => Number(noted.has(b[0])) - Number(noted.has(a[0])) || b[1] - a[1])
    .map(([title]) => title)
}

/** Ghi chú để trích: đúng từ khóa của kịch bản nếu có, không thì thuộc kỹ năng yếu nhất. */
function highlightedNote(
  results: readonly AnalyzeItem[],
  topSkill: string | undefined,
  keywords: readonly string[] | undefined,
): string | undefined {
  const noted = results.filter((item) => isMissed(item) && item.note)
  const byKeyword = keywords
    ? noted.find((item) => mentionsAny([(item.note ?? '').toLowerCase()], keywords))
    : undefined
  return (byKeyword ?? noted.find((item) => skillTitle(item) === topSkill))?.note
}

/** Kỹ năng em làm đúng mọi câu, nhiều câu nhất trước. */
function strongSkill(results: readonly AnalyzeItem[]): string | undefined {
  const weak = new Set(weakSkills(results))
  const counts = countBy(
    results.filter((item) => !weak.has(skillTitle(item))),
    skillTitle,
  )
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
}

function analysisVars(
  input: AnalyzeInput,
  facts: AnalysisFacts,
  scenario: AnalysisScenario,
): TemplateVars {
  const weak = weakSkills(input.results)
  const note = highlightedNote(input.results, weak[0], scenario.when.noteKeywords)
  return {
    ten: input.student.displayName,
    lop: String(input.student.grade),
    ti_le: formatPercent(facts.accuracy),
    so_dung: String(facts.correct),
    tong_cau: String(facts.total),
    chu_de: topicTitles(input.topicIds).join(', ') || input.examTitle,
    ky_nang_yeu_1: weak[0],
    ky_nang_yeu_2: weak[1],
    ky_nang_tot: strongSkill(input.results),
    ghi_chu_noi_bat: note ? compact(note, NOTE_TEXT_MAX) : undefined,
    so_bo_trong: facts.skipped > 0 ? String(facts.skipped) : undefined,
    thoi_gian:
      input.durationSec !== undefined
        ? `${Math.max(1, Math.round(input.durationSec / SECONDS_PER_MINUTE))} phút`
        : undefined,
  }
}

/** Mẫu nhận xét cho một câu, theo thứ tự ưu tiên; câu đúng không ghi chú thì không nhận xét. */
function itemNoteCandidates(
  item: AnalyzeItem,
  scenario: AnalysisScenario,
  data: MockData,
): (string | undefined)[] {
  const notes = data.analyses.itemNotes
  if (item.status === 'skipped') return [notes.skipped]
  if (item.status === 'wrong')
    return item.note ? [scenario.itemNote, notes.withNote] : [notes.noNote]
  return item.note ? [notes.correctWithNote] : []
}

function itemNote(
  item: AnalyzeItem,
  input: AnalyzeInput,
  scenario: AnalysisScenario,
  data: MockData,
): string | undefined {
  const vars: TemplateVars = {
    ten: input.student.displayName,
    cau: String(item.position + 1),
    ky_nang: skillTitle(item),
    muc: levelLabel(item.level),
    ghi_chu: item.note ? compact(item.note, NOTE_TEXT_MAX) : undefined,
    loi: item.errorLabel,
  }
  const candidates = itemNoteCandidates(item, scenario, data)
  const template = candidates.find((text) => text !== undefined && canRender(text, vars))
  return template ? renderTemplate(template, vars) : undefined
}

export function mockAnalyze(input: AnalyzeInput, data: MockData): AnalysisOutput {
  const facts = analysisFacts(input)
  const usable = (scenario: AnalysisScenario) => {
    const vars = analysisVars(input, facts, scenario)
    return (
      whenMatches(scenario.when, input, facts) &&
      canRender(scenario.overview, vars) &&
      canRender(scenario.nextSuggestion, vars)
    )
  }
  // Ưu tiên cao trước; cùng mức ưu tiên thì giữ thứ tự "cụ thể nhất trước" của rankMatching.
  const scenario = rankMatching(data.analyses.scenarios, usable).sort(
    (a, b) => b.priority - a.priority,
  )[0]
  if (!scenario)
    throw new AiError('unknown', { detail: 'Dữ liệu mẫu thiếu kịch bản phân tích mặc định.' })
  const vars = analysisVars(input, facts, scenario)
  const items = Object.fromEntries(
    input.results.flatMap((item) => {
      const note = itemNote(item, input, scenario, data)
      return note ? [[item.questionId, note]] : []
    }),
  )
  return AnalysisOutputSchema.parse({
    overview: renderTemplate(scenario.overview, vars),
    patterns: scenario.patterns
      .filter((pattern) => canRender(pattern, vars))
      .map((pattern) => renderTemplate(pattern, vars)),
    nextSuggestion: renderTemplate(scenario.nextSuggestion, vars),
    items,
  })
}
