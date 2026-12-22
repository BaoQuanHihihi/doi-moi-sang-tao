/**
 * `pnpm ai:smoke`: soạn thử một đề 3 câu (Lũy thừa, lớp 6) bằng nhà cung cấp AI hiện tại
 * (Claude/Gemini nếu có key trong .env, không thì mock) rồi in kết quả. Không bao giờ in key.
 * `pnpm ai:smoke --demo`: soạn đề tiếp theo cho cả ba học sinh demo (nhiều câu hơn, tốn token hơn).
 */
import { parseArgs } from 'node:util'
import {
  type AiProvider,
  createAiProvider,
  type GenerateExamRequest,
  type GenerateExamResult,
  isAiError,
} from '@dvs/ai'
import { getSkill } from '@dvs/curriculum'
import { formatAiModeLog, getEnv } from '../src/env'
import { demoRequests } from './demo-requests'

const DEFAULT_REQUEST: GenerateExamRequest = {
  studentId: 'smoke-test',
  student: { displayName: 'Học sinh thử', grade: 6, notes: {} },
  kind: 'practice',
  gradeOfContent: 6,
  topicIds: ['g6.luy-thua'],
  skillIds: [],
  mix: {
    mcq: { easy: 1, medium: 1, hard: 0 },
    essay: { easy: 0, medium: 1, hard: 0 },
  },
}

function printRequest(request: GenerateExamRequest): void {
  const gaps = (request.gapSkillIds ?? []).map((id) => getSkill(id)?.title ?? id)
  console.log(`\n=== ${request.student.displayName} (lớp ${request.student.grade}) ===`)
  console.log(`Kỹ năng đang hổng: ${gaps.join('; ') || 'chưa có'}`)
  for (const reason of request.suggestionReasons ?? []) console.log(`Gợi ý: ${reason}`)
}

function printResult({ output, usage, trimmed, missing }: GenerateExamResult, seconds: string) {
  console.log(`\n${output.title} (${seconds} giây)`)
  for (const line of output.rationale) console.log(`  • ${line}`)
  output.questions.forEach((question, index) => {
    console.log(`\nCâu ${index + 1} [${question.type} · ${question.level} · ${question.skillId}]`)
    console.log(`  ${question.text}`)
    question.choices?.forEach((choice, choiceIndex) => {
      console.log(`  ${'ABCD'[choiceIndex]}. ${choice}`)
    })
    console.log(`  Đáp án: ${question.answer}`)
  })
  console.log(
    `\nToken: vào ${usage.inputTokens}, ra ${usage.outputTokens}, ${usage.calls} lượt gọi (${usage.provider}/${usage.model})`,
  )
  if (trimmed > 0) console.log(`Đã bỏ ${trimmed} câu thừa.`)
  if (missing > 0) console.log(`Còn thiếu ${missing} câu.`)
}

/** Số câu trùng với đề đã giao; AI thật có thể viết lại nên chỉ so được mã câu mẫu và nguyên văn. */
function countRepeated(request: GenerateExamRequest, result: GenerateExamResult): number {
  const recent = request.recentQuestions ?? []
  return result.output.questions.filter((question) =>
    recent.some((old) => old.text === question.text || (old.sourceId ?? '') === question.sourceId),
  ).length
}

async function smoke(ai: AiProvider, request: GenerateExamRequest): Promise<void> {
  const startedAt = Date.now()
  const result = await ai.generateExam(request, {
    deep: false,
    onProgress: (done, total) => console.log(`  Đã xong ${done}/${total} câu`),
  })
  printResult(result, ((Date.now() - startedAt) / 1000).toFixed(1))
  console.log(`Câu trùng với đề đã giao: ${countRepeated(request, result)}`)
}

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { demo: { type: 'boolean', default: false } } })
  const env = getEnv()
  console.log(formatAiModeLog(env))
  const ai = createAiProvider(env)
  const requests = values.demo ? await demoRequests() : [DEFAULT_REQUEST]
  for (const request of requests) {
    if (values.demo) printRequest(request)
    await smoke(ai, request)
  }
}

main().catch((error: unknown) => {
  if (isAiError(error)) {
    console.error(`Lỗi AI (${error.code}): ${error.message}`)
    if (error.detail) console.error(`Chi tiết: ${error.detail}`)
  } else {
    console.error(error)
  }
  process.exitCode = 1
})
