/** Câu hỏi mẫu cho test của các màn hình đề, chấm bài, kết quả. */
import type { ExamDetail, Question } from '@dvs/shared'

export const mcq = (id: string, patch: Partial<Question> = {}): Question => ({
  id,
  position: 0,
  type: 'mcq',
  level: 'easy',
  skillId: 'g9.he-phuong-trinh.cong-dai-so',
  target: null,
  text: `Câu ${id}: tính $1+1$`,
  choices: ['1', '2', '3', '4'],
  answer: 'B',
  solution: '$1+1=2$',
  distractors: { A: 'g9.he-phuong-trinh.err.tru-sai-dau', C: 'cộng thừa 1', D: null },
  verifyStatus: 'none',
  ...patch,
})

export const essay = (id: string, patch: Partial<Question> = {}): Question => ({
  id,
  position: 0,
  type: 'essay',
  level: 'medium',
  skillId: 'g9.he-phuong-trinh.cong-dai-so',
  target: null,
  text: `Câu ${id}: giải phương trình`,
  answer: '$x=2$',
  solution: 'Chuyển vế.',
  verifyStatus: 'none',
  ...patch,
})

export const examDetail = (questions: Question[], patch: Partial<ExamDetail> = {}): ExamDetail => ({
  student: { id: 'hs-1', name: 'Bảo', grade: 9 },
  exam: {
    id: 'de-1',
    studentId: 'hs-1',
    kind: 'practice',
    title: 'Luyện tập',
    gradeOfContent: 9,
    topicIds: ['g9.he-phuong-trinh'],
    skillIds: ['g9.he-phuong-trinh.cong-dai-so'],
    mix: { mcq: { easy: 1, medium: 1, hard: 0 }, essay: { easy: 0, medium: 0, hard: 0 } },
    attachments: [],
    rationale: [],
    suggestionReasons: [],
    provider: 'mock',
    model: null,
    deep: false,
    createdAt: 1,
    questions,
  },
  grading: null,
  analysis: null,
  verification: null,
  ...patch,
})
