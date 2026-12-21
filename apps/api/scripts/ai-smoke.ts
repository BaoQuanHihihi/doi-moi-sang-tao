/**
 * `pnpm ai:smoke`: soạn thử một đề 3 câu (Lũy thừa, lớp 6) bằng nhà cung cấp AI hiện tại
 * (Claude/Gemini nếu có key trong .env, không thì mock) rồi in kết quả. Không bao giờ in key.
 */
import { createAiProvider, isAiError } from '@dvs/ai'
import { formatAiModeLog, getEnv } from '../src/env'

const SMOKE_TOPIC = 'g6.luy-thua'

async function main(): Promise<void> {
  const env = getEnv()
  console.log(formatAiModeLog(env))
  const ai = createAiProvider(env)
  const startedAt = Date.now()
  const result = await ai.generateExam(
    {
      studentId: 'smoke-test',
      student: { displayName: 'Học sinh thử', grade: 6, notes: {} },
      kind: 'practice',
      gradeOfContent: 6,
      topicIds: [SMOKE_TOPIC],
      skillIds: [],
      mix: {
        mcq: { easy: 1, medium: 1, hard: 0 },
        essay: { easy: 0, medium: 1, hard: 0 },
      },
    },
    {
      deep: false,
      onProgress: (done, total) => console.log(`  Đã xong ${done}/${total} câu`),
    },
  )
  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)
  console.log(`\n${result.output.title} (${seconds} giây)`)
  for (const line of result.output.rationale) console.log(`  • ${line}`)
  result.output.questions.forEach((question, index) => {
    console.log(`\nCâu ${index + 1} [${question.type} · ${question.level} · ${question.skillId}]`)
    console.log(`  ${question.text}`)
    question.choices?.forEach((choice, choiceIndex) => {
      console.log(`  ${'ABCD'[choiceIndex]}. ${choice}`)
    })
    console.log(`  Đáp án: ${question.answer}`)
  })
  const { usage } = result
  console.log(
    `\nToken: vào ${usage.inputTokens}, ra ${usage.outputTokens}, ${usage.calls} lượt gọi (${usage.provider}/${usage.model})`,
  )
  if (result.trimmed > 0) console.log(`Đã bỏ ${result.trimmed} câu thừa.`)
  if (result.missing > 0) console.log(`Còn thiếu ${result.missing} câu.`)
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
