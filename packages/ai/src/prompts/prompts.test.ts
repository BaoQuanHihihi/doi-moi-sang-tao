import { GenerateExamInputSchema, type ReportInput } from '@dvs/shared'
import { describe, expect, it } from 'vitest'
import { parseInput } from '../input'
import { ERROR_MULTIPLY, examRequest, mcq, mixOf, SKILL_VALUE } from '../testing'
import {
  analyzePrompt,
  drawFigurePrompt,
  fillMissingPrompt,
  formatReminder,
  generateExamPrompt,
  parentMessagePrompt,
  photoGradePrompt,
  solvePrompt,
  stripSubQuestions,
} from './index'

const exam = parseInput(
  GenerateExamInputSchema,
  examRequest({
    student: {
      displayName: 'Minh Anh',
      grade: 6,
      notes: { level: 'Trung bình khá', commonMistakes: 'Hay nhân cơ số với số mũ' },
    },
    focusText: 'so sánh lũy thừa',
    gapSkillIds: [SKILL_VALUE],
    suggestionShift: -1,
    suggestionReasons: ['Đề trước đúng 40%'],
    historyDigest: 'Đề 1 (01/12): đúng 4/10.',
    recentQuestions: [{ text: 'Tính $2^{10}$.' }],
    attachments: [{ kind: 'text', name: 'de.docx', text: 'Bài 1. Tính $5^2$.' }],
  }),
)

const report: ReportInput = {
  summary: {
    displayName: 'Gia Hân',
    grade: 7,
    periodStart: Date.UTC(2026, 10, 1),
    periodEnd: Date.UTC(2026, 11, 1),
    examCount: 6,
    accuracyStart: 0.45,
    accuracyEnd: 0.72,
    filledSkills: [{ skillId: 'g6.luy-thua.so-sanh', title: 'So sánh hai lũy thừa' }],
    practicingSkills: [],
    gapSkills: [],
    skillCounts: { untested: 0, gap: 1, filling: 2, filled: 3, solid: 4 },
    plan: 'Luyện thêm bài so sánh lũy thừa',
  },
  addressTerm: 'cô',
  length: 'short',
}

describe('prompts là hàm thuần', () => {
  it('cùng đầu vào → cùng câu lệnh, không sửa đầu vào', () => {
    const copy = structuredClone(exam)
    expect(generateExamPrompt(exam)).toEqual(generateExamPrompt(exam))
    expect(exam).toEqual(copy)
  })
})

describe('generateExamPrompt', () => {
  const { system, user } = generateExamPrompt(exam)

  it('đủ ngữ cảnh: ghi chú, độ khó, lịch sử, lỗ hổng, kỹ năng hợp lệ, lỗi thường gặp, câu đã giao', () => {
    expect(user).toContain('Hay nhân cơ số với số mũ')
    expect(user).toContain('Đề trước đúng 40%')
    expect(user).toContain('giảm độ khó 1 bậc')
    expect(user).toContain('Đề 1 (01/12): đúng 4/10.')
    expect(user).toContain(`${SKILL_VALUE}: Tính giá trị của một lũy thừa`)
    expect(user).toContain(ERROR_MULTIPLY)
    expect(user).toContain('Tính $2^{10}$.')
    expect(user).toContain('so sánh lũy thừa')
    expect(user).toContain('Bài 1. Tính $5^2$.')
    expect(user).toContain('tổng 3 câu')
  })

  it('không gửi tên học sinh khi soạn đề', () => {
    expect(user).not.toContain('Minh Anh')
  })

  it('quy tắc trình bày: LaTeX trong $...$, số thập phân {,}, lời giải ≤ 4 dòng, phương án nhiễu gắn errorId', () => {
    expect(system).toContain('$...$')
    expect(system).toContain('2{,}5')
    expect(system).toContain('tối đa 4 dòng')
    expect(system).toContain('errorId')
  })
})

describe('fillMissingPrompt', () => {
  it('chỉ xin phần còn thiếu, kèm danh sách câu đã có', () => {
    const { user } = fillMissingPrompt(exam, mixOf([0, 1, 0], [0, 0, 0]), [mcq(3)])
    expect(user).toContain('ĐỀ CÒN THIẾU 1 CÂU')
    expect(user).toContain('Giá trị của $2^3$ là:')
    expect(user).not.toContain('Đề 1 (01/12)')
  })
})

describe('analyzePrompt', () => {
  it('câu sai không ghi chú được nhắc là chưa đủ thông tin', () => {
    const { system, user } = analyzePrompt({
      student: { displayName: 'Minh', grade: 6, notes: {} },
      examTitle: 'Luyện tập lũy thừa',
      kind: 'practice',
      topicIds: ['g6.luy-thua'],
      fit: 'hard',
      durationSec: 1500,
      results: [
        {
          questionId: 'q1',
          position: 0,
          type: 'mcq',
          level: 'easy',
          skillId: SKILL_VALUE,
          status: 'correct',
        },
        {
          questionId: 'q2',
          position: 1,
          type: 'essay',
          level: 'hard',
          skillId: SKILL_VALUE,
          status: 'wrong',
        },
      ],
    })
    expect(user).toContain('Minh')
    expect(user).toContain('q2')
    expect(system + user).toContain('chưa đủ thông tin')
  })
})

describe('parentMessagePrompt', () => {
  it('chỉ có số liệu của ReportSummary, cấm bịa số', () => {
    const { system, user } = parentMessagePrompt(report)
    expect(system).toContain('CHỈ dùng số liệu')
    expect(user).toMatchSnapshot()
  })
})

describe('photoGradePrompt', () => {
  it('liệt kê câu theo thứ tự, đáp án, lời giải và lỗi của phương án nhiễu', () => {
    const question = mcq(3)
    const { user } = photoGradePrompt({
      questions: [
        {
          id: 'q2',
          position: 1,
          type: 'essay',
          level: 'easy',
          skillId: SKILL_VALUE,
          text: 'Tính $3^2$.',
          answer: '$9$',
          solution: '$9$.',
        },
        { id: 'q1', position: 0, ...question },
      ],
      images: [{ mediaType: 'image/jpeg', dataBase64: 'YQ==' }],
    })
    expect(user.indexOf('Câu 1')).toBeLessThan(user.indexOf('Câu 2'))
    expect(user).toContain('A – ')
    expect(user).toContain('Đáp án: C')
  })
})

describe('solvePrompt', () => {
  it('không kèm đáp án, chỉ đề và phương án', () => {
    const { user } = solvePrompt({
      gradeOfContent: 6,
      questions: [
        {
          id: 'q1',
          type: 'mcq',
          text: 'Giá trị của $2^3$ là:',
          choices: ['$6$', '$9$', '$8$', '$5$'],
        },
      ],
    })
    expect(user).toMatchSnapshot()
  })
})

describe('drawFigurePrompt', () => {
  it('bỏ các ý hỏi, chỉ vẽ giả thiết', () => {
    expect(stripSubQuestions('Cho tam giác $ABC$ vuông tại $A$. a) Chứng minh $AB < BC$.')).toBe(
      'Cho tam giác $ABC$ vuông tại $A$.',
    )
    const { system, user } = drawFigurePrompt({
      questionText: 'Cho tam giác $ABC$ vuông tại $A$. a) Tính $BC$.',
      gradeOfContent: 7,
    })
    expect(system).toContain('viewBox="0 0 320 240"')
    expect(user).not.toContain('Tính $BC$')
  })
})

describe('formatReminder', () => {
  it('liệt kê lỗi lần trước', () => {
    expect(formatReminder(['answer: phải là A–D'])).toContain('- answer: phải là A–D')
  })
})
