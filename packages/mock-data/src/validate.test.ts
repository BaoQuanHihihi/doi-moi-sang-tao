import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { FIXTURES_DIR, loadMockData, type MockData, MockDataError, readMockData } from './loader'
import { validateMockData } from './validate'

const data = loadMockData()

function messages(report: ReturnType<typeof validateMockData>): string {
  return report.errors.map((issue) => `${issue.file} ${issue.path}: ${issue.message}`).join('\n')
}

describe('dữ liệu mẫu hiện có', () => {
  it('nạp được và hợp lệ (không kiểm độ phủ)', () => {
    const report = validateMockData(data)
    expect(messages(report)).toBe('')
    expect(report.stats.questions).toBe(data.questions.length)
    expect(report.stats.mismatch).toBeGreaterThanOrEqual(2)
  })

  it('đạt độ phủ lớp 6 và 7', () => {
    expect(messages(validateMockData(data, { coverageGrades: [6, 7] }))).toBe('')
  })

  it('kiểm độ phủ lớp 8 báo thiếu chủ đề (dữ liệu sẽ có ở bước 7)', () => {
    expect(validateMockData(data, { coverageGrades: [8] }).errors.length).toBeGreaterThan(0)
  })

  it('nạp lại dùng cache', () => {
    expect(loadMockData()).toBe(data)
  })
})

describe('validateMockData bắt lỗi', () => {
  const first = data.questions[0]
  if (!first) throw new Error('Thiếu câu mẫu')

  it('trùng id, kỹ năng không thuộc chủ đề', () => {
    const broken: MockData = {
      ...data,
      questions: [
        ...data.questions,
        { ...first },
        { ...first, id: 'g6-lt-999', skillId: 'g6.phan-so.so-sanh-phan-so' },
      ],
    }
    const text = messages(validateMockData(broken))
    expect(text).toContain(first.id)
    expect(text).toContain('g6.phan-so.so-sanh-phan-so')
  })

  it('mẫu tin nhắn có chữ số hoặc biến lạ', () => {
    const templates = [
      ...data.reports.templates,
      { id: 'bad', when: {}, length: 'full' as const, text: 'Em đạt 90% {bien_la}.' },
    ]
    const text = messages(validateMockData({ ...data, reports: { templates } }))
    expect(text).toContain('bien_la')
    expect(text).toMatch(/số|chữ số/)
  })
})

describe('readMockData', () => {
  const root = mkdtempSync(join(tmpdir(), 'dvs-mock-'))
  afterAll(() => rmSync(root, { recursive: true, force: true }))

  it('báo lỗi kèm đường dẫn file khi YAML sai schema', () => {
    cpSync(FIXTURES_DIR, root, { recursive: true })
    writeFileSync(
      join(root, 'exams', 'g6', 'hong.yaml'),
      'topicId: g6.luy-thua\ngrade: 6\nquestions:\n  - id: 1\n',
    )
    const { issues } = readMockData(root)
    expect(issues.some((issue) => issue.file.includes('hong.yaml'))).toBe(true)
    expect(() => loadMockData(root)).toThrow(MockDataError)
  })
})
