/**
 * Nạp dữ liệu mẫu từ `fixtures/` (YAML → Zod). `readMockData` gom mọi lỗi để báo cáo;
 * `loadMockData` dùng khi chạy (mock provider) và ném lỗi nếu dữ liệu hỏng. Kết quả được cache.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Grade } from '@dvs/shared'
import { parse as parseYaml } from 'yaml'
import type { z } from 'zod'
import {
  type AnalysisFixtureFile,
  AnalysisFixtureFileSchema,
  ExamFixtureFileSchema,
  type FigureFixture,
  FigureFixtureFileSchema,
  type GenerationFixtureFile,
  GenerationFixtureFileSchema,
  type MockQuestionFixture,
  type PhotoFixtureFile,
  PhotoFixtureFileSchema,
  type ReportFixtureFile,
  ReportFixtureFileSchema,
} from './schemas'

/** Thư mục fixtures mặc định của package. */
export const FIXTURES_DIR = fileURLToPath(new URL('../fixtures/', import.meta.url))

/** Câu hỏi mẫu kèm chủ đề, lớp và file nguồn. */
export interface MockQuestion extends MockQuestionFixture {
  readonly topicId: string
  readonly grade: Grade
  /** Đường dẫn file tính từ thư mục fixtures, ví dụ `exams/g6/luy-thua.yaml`. */
  readonly file: string
}

export interface MockData {
  readonly questions: readonly MockQuestion[]
  readonly questionById: ReadonlyMap<string, MockQuestion>
  readonly analyses: AnalysisFixtureFile
  readonly reports: ReportFixtureFile
  readonly photo: PhotoFixtureFile
  readonly generation: GenerationFixtureFile
  readonly figures: readonly FigureFixture[]
  readonly figureById: ReadonlyMap<string, FigureFixture>
}

/** Một lỗi trong dữ liệu mẫu, đủ để tìm và sửa. */
export interface FixtureIssue {
  readonly file: string
  readonly path: string
  readonly message: string
}

export class MockDataError extends Error {
  constructor(readonly issues: readonly FixtureIssue[]) {
    super(
      `Dữ liệu mẫu không hợp lệ (${issues.length} lỗi):\n${issues
        .slice(0, 20)
        .map(formatIssue)
        .join('\n')}`,
    )
    this.name = 'MockDataError'
  }
}

export function formatIssue(issue: FixtureIssue): string {
  return `  - ${issue.file}${issue.path ? ` › ${issue.path}` : ''}: ${issue.message}`
}

const SINGLE_FILES = {
  analyses: 'analyses/scenarios.yaml',
  reports: 'reports/templates.yaml',
  photo: 'photo-grading/scenarios.yaml',
  generation: 'generation/rationales.yaml',
} as const

function toPosix(path: string): string {
  return path.split(sep).join('/')
}

/** Các file .yaml trong một thư mục con (đệ quy), sắp xếp để kết quả ổn định. */
function listYamlFiles(root: string, subdir: string): string[] {
  const dir = join(root, subdir)
  if (!existsSync(dir)) return []
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.yaml') || name.endsWith('.yml'))
    .map((name) => toPosix(relative(root, join(dir, name))))
    .sort()
}

interface Collector {
  issues: FixtureIssue[]
}

function readYaml(root: string, file: string, collector: Collector): unknown {
  const full = join(root, file)
  if (!existsSync(full)) {
    collector.issues.push({ file, path: '', message: 'Thiếu file.' })
    return undefined
  }
  try {
    return parseYaml(readFileSync(full, 'utf8'))
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    collector.issues.push({ file, path: '', message: `YAML không đọc được: ${message}` })
    return undefined
  }
}

function parseWith<S extends z.ZodType>(
  schema: S,
  value: unknown,
  file: string,
  collector: Collector,
): z.infer<S> | undefined {
  if (value === undefined) return undefined
  const result = schema.safeParse(value)
  if (result.success) return result.data
  for (const issue of result.error.issues) {
    collector.issues.push({ file, path: issue.path.map(String).join('.'), message: issue.message })
  }
  return undefined
}

function readQuestions(root: string, collector: Collector): MockQuestion[] {
  return listYamlFiles(root, 'exams').flatMap((file) => {
    const data = parseWith(ExamFixtureFileSchema, readYaml(root, file, collector), file, collector)
    if (!data) return []
    return data.questions.map((question) => ({
      ...question,
      topicId: data.topicId,
      grade: data.grade,
      file,
    }))
  })
}

function readFigures(root: string, collector: Collector): FigureFixture[] {
  return listYamlFiles(root, 'figures').flatMap((file) => {
    const data = parseWith(
      FigureFixtureFileSchema,
      readYaml(root, file, collector),
      file,
      collector,
    )
    return data?.figures ?? []
  })
}

/**
 * Đọc toàn bộ dữ liệu mẫu, gom mọi lỗi schema/YAML (không ném lỗi).
 * Mã câu trùng được giữ câu đầu tiên trong `questionById`; `validateMockData` báo lỗi trùng.
 */
export function readMockData(root: string = FIXTURES_DIR): {
  data: MockData | undefined
  issues: FixtureIssue[]
} {
  const collector: Collector = { issues: [] }
  const single = <S extends z.ZodType>(schema: S, file: string) =>
    parseWith(schema, readYaml(root, file, collector), file, collector)

  const questions = readQuestions(root, collector)
  const figures = readFigures(root, collector)
  const analyses = single(AnalysisFixtureFileSchema, SINGLE_FILES.analyses)
  const reports = single(ReportFixtureFileSchema, SINGLE_FILES.reports)
  const photo = single(PhotoFixtureFileSchema, SINGLE_FILES.photo)
  const generation = single(GenerationFixtureFileSchema, SINGLE_FILES.generation)

  if (!analyses || !reports || !photo || !generation) {
    return { data: undefined, issues: collector.issues }
  }

  const questionById = new Map<string, MockQuestion>()
  for (const question of questions) {
    if (!questionById.has(question.id)) questionById.set(question.id, question)
  }
  const figureById = new Map<string, FigureFixture>()
  for (const figure of figures) {
    if (!figureById.has(figure.id)) figureById.set(figure.id, figure)
  }

  const data: MockData = {
    questions,
    questionById,
    analyses,
    reports,
    photo,
    generation,
    figures,
    figureById,
  }
  return { data, issues: collector.issues }
}

const cache = new Map<string, MockData>()

/** Dữ liệu mẫu đã kiểm tra schema, nạp một lần cho mỗi thư mục. Dữ liệu hỏng → `MockDataError`. */
export function loadMockData(root: string = FIXTURES_DIR): MockData {
  const cached = cache.get(root)
  if (cached) return cached
  const { data, issues } = readMockData(root)
  if (!data || issues.length > 0) throw new MockDataError(issues)
  cache.set(root, data)
  return data
}

/** Xóa cache (dùng trong test hoặc khi sửa fixture lúc đang chạy dev). */
export function clearMockDataCache(): void {
  cache.clear()
}
