/**
 * `pnpm mock:validate` – kiểm tra toàn bộ dữ liệu mẫu (schema, mã kỹ năng/lỗi, mẫu câu).
 * Bật kiểm tra độ phủ: `pnpm mock:validate --coverage` (cả 4 lớp) hoặc `--coverage=6,7`.
 */
import { type Grade, GradeSchema } from '@dvs/shared'
import { formatIssue, readMockData } from './loader'
import { loadDemoSeed, validateDemoSeed } from './seed'
import { validateMockData } from './validate'

const ALL_GRADES: readonly Grade[] = [6, 7, 8, 9]

function parseCoverage(args: readonly string[]): Grade[] {
  const flag = args.find((arg) => arg === '--coverage' || arg.startsWith('--coverage='))
  if (!flag) return []
  if (flag === '--coverage') return [...ALL_GRADES]
  return flag
    .slice('--coverage='.length)
    .split(',')
    .map((value) => GradeSchema.parse(Number(value.trim())))
}

function main(): number {
  const coverageGrades = parseCoverage(process.argv.slice(2))
  const { data, issues } = readMockData()
  if (!data || issues.length > 0) {
    console.error(`✗ Dữ liệu mẫu sai schema (${issues.length} lỗi):`)
    for (const issue of issues) console.error(formatIssue(issue))
    return 1
  }

  const report = validateMockData(data, { coverageGrades })
  const { stats } = report
  console.log(
    `Dữ liệu mẫu: ${stats.questions} câu (lớp 6: ${stats.byGrade[6]}, 7: ${stats.byGrade[7]}, ` +
      `8: ${stats.byGrade[8]}, 9: ${stats.byGrade[9]}) · ${Object.keys(stats.byTopic).length} chủ đề · ` +
      `${stats.withTarget} câu có target · ${stats.mismatch} câu mockVerifyMismatch · ${stats.figures} hình`,
  )
  console.log(
    `Kịch bản: ${stats.analysisScenarios} phân tích · ${stats.reportTemplates} mẫu tin nhắn · ` +
      `${stats.photoScenarios} chấm ảnh · ${stats.rationales} lý do soạn đề`,
  )
  console.log(
    coverageGrades.length > 0
      ? `Kiểm tra độ phủ: lớp ${coverageGrades.join(', ')}`
      : 'Kiểm tra độ phủ: tắt (bật bằng --coverage hoặc --coverage=6,7)',
  )
  for (const warning of report.warnings) console.warn(`⚠${formatIssue(warning).slice(1)}`)

  const seed = loadDemoSeed()
  const errors = [...report.errors, ...validateDemoSeed(seed, data)]
  const demoExams = seed.students.flatMap((student) => student.exams)
  console.log(`Dữ liệu demo: ${seed.students.length} học sinh · ${demoExams.length} đề`)
  if (errors.length > 0) {
    console.error(`✗ ${errors.length} lỗi:`)
    for (const error of errors) console.error(formatIssue(error))
    return 1
  }
  console.log('✓ Dữ liệu mẫu hợp lệ.')
  return 0
}

process.exitCode = main()
