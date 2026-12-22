import { describe, expect, it } from 'vitest'
import { loadMockData } from './loader'
import {
  type DemoExam,
  type DemoSeed,
  DemoSeedSchema,
  loadDemoSeed,
  validateDemoSeed,
} from './seed'

const data = loadMockData()
const seed = loadDemoSeed()

/** Bản sao của seed với đề đầu tiên của học sinh đầu tiên được sửa. */
function withFirstExam(change: (exam: DemoExam) => DemoExam): DemoSeed {
  return {
    students: seed.students.map((student, index) =>
      index === 0
        ? { ...student, exams: student.exams.map((exam, i) => (i === 0 ? change(exam) : exam)) }
        : student,
    ),
  }
}

const issues = (value: DemoSeed) =>
  validateDemoSeed(value, data)
    .map((issue) => `${issue.path}: ${issue.message}`)
    .join('\n')

describe('dữ liệu học sinh demo', () => {
  it('hợp lệ và có đúng ba em theo docs/04 §3', () => {
    expect(issues(seed)).toBe('')
    expect(seed.students.map(({ name, grade }) => [name, grade])).toEqual([
      ['Minh An', 6],
      ['Gia Hân', 7],
      ['Quốc Bảo', 9],
    ])
  })

  it('báo lỗi khi tham chiếu câu không tồn tại hoặc sai chủ đề', () => {
    const broken = withFirstExam((exam) => ({
      ...exam,
      questions: ['g6-khong-co-999', 'g9-hpt-001', ...exam.questions.slice(2)],
    }))
    const text = issues(broken)
    expect(text).toContain('Không có câu g6-khong-co-999')
    expect(text).toContain('g9-hpt-001 không thuộc lớp hoặc chủ đề')
    expect(text).toContain('Kết quả của câu không có trong đề')
  })

  it('báo lỗi khi thiếu kết quả chấm (R2)', () => {
    const broken = withFirstExam((exam) => ({
      ...exam,
      ...(exam.grading ? { grading: { ...exam.grading, results: {} } } : {}),
    }))
    expect(issues(broken)).toContain('Thiếu kết quả chấm')
  })

  it('báo lỗi khi câu trắc nghiệm sai mà không ghi phương án đã khoanh', () => {
    const broken = withFirstExam((exam) => {
      const mcq = exam.questions.find((id) => data.questionById.get(id)?.type === 'mcq')
      if (!mcq || !exam.grading) throw new Error('Đề demo đầu tiên cần câu trắc nghiệm đã chấm')
      const results = { ...exam.grading.results, [mcq]: { status: 'wrong' as const } }
      return { ...exam, grading: { ...exam.grading, results } }
    })
    expect(issues(broken)).toContain('Ghi `chosen`')
  })

  it('báo lỗi khi trùng mã hoặc chấm trước khi soạn đề', () => {
    const [first] = seed.students
    if (!first) throw new Error('Thiếu học sinh demo')
    expect(issues({ students: [...seed.students, first] })).toContain('bị trùng')
    const early = withFirstExam((exam) => ({ ...exam, daysAgo: 1 }))
    expect(issues(early)).toContain('Chấm trước khi soạn đề')
  })

  it('schema từ chối trường lạ và mốc ngày ở tương lai', () => {
    const [first] = seed.students
    expect(DemoSeedSchema.safeParse({ students: [{ ...first, diem: 10 }] }).success).toBe(false)
    expect(DemoSeedSchema.safeParse({ students: [{ ...first, createdDaysAgo: 0 }] }).success).toBe(
      false,
    )
  })
})
