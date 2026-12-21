/// <reference types="node" />
// Kiểu Node chỉ cần cho console.log in thống kê ra log của test.
import { CommonErrorSchema, CurriculumSchema, SkillSchema, TopicSchema } from '@dvs/shared'
import { afterAll, describe, expect, test } from 'vitest'
import {
  COMMON_ERRORS,
  getCurriculum,
  getError,
  getErrorsBySkill,
  getErrorsByTopic,
  getSkill,
  getSkillsByTopic,
  getTopic,
  getTopicsByGrade,
  isValidSkillId,
  SKILLS,
  TOPICS,
} from './index'

/**
 * Mục lục CURR của bản thử (lớp 6–9) → các chủ đề phủ mục đó.
 * Một mục lớn có thể được tách thành nhiều chủ đề để mỗi chủ đề giữ 4–8 kỹ năng.
 */
const CURR_COVERAGE: Record<string, readonly string[]> = {
  '6/Tập hợp': ['g6.tap-hop'],
  '6/Số tự nhiên': ['g6.so-tu-nhien', 'g6.luy-thua'],
  '6/Tính chia hết': ['g6.tinh-chia-het'],
  '6/Số nguyên': ['g6.so-nguyen'],
  '6/Phân số và số thập phân': ['g6.phan-so', 'g6.so-thap-phan'],
  '6/Hình học trực quan các hình phẳng cơ bản': ['g6.hinh-phang', 'g6.hinh-hoc-co-ban'],
  '6/Tính đối xứng của hình phẳng': ['g6.doi-xung'],
  '6/Thu thập và tổ chức biểu diễn dữ liệu': ['g6.du-lieu'],
  '6/Xác suất thực nghiệm cơ bản': ['g6.xac-suat-thuc-nghiem'],
  '7/Số hữu tỉ': ['g7.so-huu-ti'],
  '7/Số thực': ['g7.so-thuc'],
  '7/Tỉ lệ thức': ['g7.ti-le-thuc'],
  '7/Đại lượng tỉ lệ thuận nghịch': ['g7.dai-luong-ti-le'],
  '7/Biểu thức đại số': ['g7.bieu-thuc-dai-so'],
  '7/Đa thức một biến': ['g7.da-thuc-mot-bien'],
  '7/Góc': ['g7.goc'],
  '7/Đường thẳng song song': ['g7.duong-thang-song-song'],
  '7/Tam giác': ['g7.tam-giac-bang-nhau', 'g7.tam-giac-can', 'g7.quan-he-tam-giac'],
  '7/Hình học không gian (lăng trụ đứng, chóp đều)': ['g7.hinh-khoi'],
  '7/Biểu đồ hình quạt tròn': ['g7.bieu-do-quat-tron'],
  '7/Biểu đồ đoạn thẳng': ['g7.bieu-do-doan-thang'],
  '7/Xác suất của biến cố ngẫu nhiên': ['g7.bien-co-xac-suat'],
  '8/Đa thức nhiều biến': ['g8.da-thuc', 'g8.hang-dang-thuc', 'g8.phan-tich-nhan-tu'],
  '8/Phân thức đại số': ['g8.phan-thuc'],
  '8/Hàm số và đồ thị': ['g8.ham-so-bac-nhat'],
  '8/Phương trình bậc nhất một ẩn': ['g8.phuong-trinh-bac-nhat'],
  '8/Các tứ giác đặc biệt': ['g8.tu-giac'],
  '8/Định lý Thales': ['g8.dinh-ly-thales'],
  '8/Tam giác đồng dạng': ['g8.tam-giac-dong-dang', 'g8.pythagore'],
  '8/Hình chóp tam giác/tứ giác đều': ['g8.hinh-chop-deu'],
  '8/Phân tích dữ liệu thống kê nâng cao': ['g8.du-lieu'],
  '8/Xác suất lý thuyết (cổ điển)': ['g8.xac-suat'],
  '9/Căn thức': ['g9.can-thuc'],
  '9/Hệ phương trình bậc nhất hai ẩn': ['g9.he-phuong-trinh'],
  '9/Bất đẳng thức': ['g9.bat-dang-thuc', 'g9.phuong-trinh-quy-ve-bac-nhat'],
  '9/Hàm số bậc hai và phương trình bậc hai': ['g9.ham-so-bac-hai', 'g9.phuong-trinh-bac-hai'],
  '9/Hệ thức lượng trong tam giác vuông': ['g9.he-thuc-luong'],
  '9/Đường tròn': ['g9.cung-va-day', 'g9.duong-tron'],
  '9/Góc với đường tròn': ['g9.goc-voi-duong-tron'],
  '9/Hình trụ': ['g9.hinh-tru'],
  '9/Hình nón': ['g9.hinh-non'],
  '9/Hình cầu': ['g9.hinh-cau'],
  '9/Thống kê dữ liệu ghép nhóm': ['g9.tan-so-ghep-nhom'],
  '9/Xác suất có điều kiện cơ bản': ['g9.xac-suat'],
}

/** Mã đã được tài liệu (docs/05, bản thử) tham chiếu: không được đổi. */
const REFERENCED_TOPIC_IDS = [
  'g6.luy-thua',
  'g6.phan-so',
  'g6.so-nguyen',
  'g6.tinh-chia-het',
  'g7.so-huu-ti',
  'g7.tam-giac-bang-nhau',
  'g7.bieu-thuc-dai-so',
  'g8.hang-dang-thuc',
  'g8.phuong-trinh-bac-nhat',
  'g8.tam-giac-dong-dang',
  'g9.can-thuc',
  'g9.he-phuong-trinh',
  'g9.phuong-trinh-bac-hai',
  'g9.duong-tron',
]
const REFERENCED_SKILL_IDS = [
  'g6.luy-thua.tinh-gia-tri',
  'g6.luy-thua.nhan-cung-co-so',
  'g6.luy-thua.so-sanh',
]
const REFERENCED_ERROR_IDS = [
  'g6.luy-thua.err.nham-voi-phep-nhan',
  'g6.luy-thua.err.dao-co-so-so-mu',
  'g6.luy-thua.err.cong-co-so-va-so-mu',
  'g6.luy-thua.err.so-sanh-theo-so-mu',
]

/** Lệnh LaTeX hay dùng: nếu xuất hiện trong công thức mà thiếu `\` là do viết sai escape. */
const LATEX_COMMANDS = [
  'frac',
  'dfrac',
  'sqrt',
  'cdot',
  'times',
  'widehat',
  'triangle',
  'circ',
  'ldots',
  'mathbb',
  'mathrm',
  'text',
  'overline',
  'parallel',
  'perp',
  'Rightarrow',
  'Leftrightarrow',
  'leq',
  'geq',
  'neq',
  'notin',
  'approx',
  'begin',
  'left',
  'right',
  'sin',
  'cos',
  'tan',
  'cot',
  'Delta',
  'pi',
]
const BARE_COMMAND = new RegExp(`(?<![\\\\a-zA-Z])(${LATEX_COMMANDS.join('|')})(?![a-zA-Z])`)
const FIRST_PRINTABLE_CODE = 0x20
const VAGUE_TITLE = /^(Hiểu|Biết|Nắm|Làm quen)/

const topicIds = new Set(TOPICS.map((topic) => topic.id))

function hasControlChar(text: string): boolean {
  return [...text].some((char) => (char.codePointAt(0) ?? 0) < FIRST_PRINTABLE_CODE)
}

function textFields(): { where: string; field: string; value: string }[] {
  return [
    ...TOPICS.map((t) => ({ where: t.id, field: 'title', value: t.title })),
    ...SKILLS.flatMap((s) => [
      { where: s.id, field: 'title', value: s.title },
      { where: s.id, field: 'description', value: s.description },
      { where: s.id, field: 'examplePattern', value: s.examplePattern },
    ]),
    ...COMMON_ERRORS.flatMap((e) => [
      { where: e.id, field: 'label', value: e.label },
      { where: e.id, field: 'wrongExample', value: e.wrongExample },
      { where: e.id, field: 'tip', value: e.tip },
    ]),
  ]
}

function mathSegments(text: string): string[] {
  return text.split('$').filter((_, index) => index % 2 === 1)
}

function duplicates(ids: readonly string[]): string[] {
  return ids.filter((id, index) => ids.indexOf(id) !== index)
}

describe('curriculum structure', () => {
  test('every id is unique across topics, skills and errors', () => {
    const all = [
      ...TOPICS.map((t) => t.id),
      ...SKILLS.map((s) => s.id),
      ...COMMON_ERRORS.map((e) => e.id),
    ]

    expect(duplicates(all)).toEqual([])
  })

  test('every entity matches the shared schemas (id format, lengths)', () => {
    for (const topic of TOPICS) TopicSchema.parse(topic)
    for (const skill of SKILLS) SkillSchema.parse(skill)
    for (const error of COMMON_ERRORS) CommonErrorSchema.parse(error)
    CurriculumSchema.parse(getCurriculum())
  })

  test('every skill belongs to an existing topic and carries its prefix', () => {
    for (const skill of SKILLS) {
      expect(topicIds.has(skill.topicId), skill.id).toBe(true)
      expect(skill.id.startsWith(`${skill.topicId}.`), skill.id).toBe(true)
    }
  })

  test('every error belongs to an existing skill of the same topic', () => {
    for (const error of COMMON_ERRORS) {
      const skill = getSkill(error.skillId)
      expect(skill, error.id).toBeDefined()
      expect(error.id.startsWith(`${skill?.topicId}.err.`), error.id).toBe(true)
    }
  })

  test('every topic has 4–8 skills', () => {
    for (const topic of TOPICS) {
      expect(topic.skills.length, topic.id).toBeGreaterThanOrEqual(4)
      expect(topic.skills.length, topic.id).toBeLessThanOrEqual(8)
    }
  })

  test('every skill has at least 2 common errors', () => {
    for (const skill of SKILLS) {
      expect(getErrorsBySkill(skill.id).length, skill.id).toBeGreaterThanOrEqual(2)
    }
  })

  test('grades 6–9 each have topics ordered 1..n', () => {
    for (const grade of [6, 7, 8, 9] as const) {
      const orders = getTopicsByGrade(grade).map((topic) => topic.order)
      expect(orders.length).toBeGreaterThan(0)
      expect(orders).toEqual(orders.map((_, index) => index + 1))
    }
  })

  test('every CURR entry of grades 6–9 is covered by existing topics', () => {
    for (const [entry, ids] of Object.entries(CURR_COVERAGE)) {
      for (const id of ids) {
        expect(topicIds.has(id), `${entry} → ${id}`).toBe(true)
        expect(id.startsWith(`g${entry.split('/')[0]}.`), `${entry} → ${id}`).toBe(true)
      }
    }
    const covered = new Set(Object.values(CURR_COVERAGE).flat())
    expect(TOPICS.filter((topic) => !covered.has(topic.id)).map((t) => t.id)).toEqual([])
  })

  test('ids referenced by the docs and prototype exist', () => {
    for (const id of REFERENCED_TOPIC_IDS) expect(getTopic(id), id).toBeDefined()
    for (const id of REFERENCED_SKILL_IDS) expect(isValidSkillId(id), id).toBe(true)
    for (const id of REFERENCED_ERROR_IDS) expect(getError(id), id).toBeDefined()
  })

  test('skill titles name a concrete, testable action', () => {
    for (const skill of SKILLS) expect(skill.title, skill.id).not.toMatch(VAGUE_TITLE)
  })
})

/** Mỗi test vệ sinh nội dung liệt kê TẤT CẢ chỗ vi phạm để sửa một lượt. */
function offenders(check: (value: string) => boolean): string[] {
  return textFields()
    .filter(({ value }) => !check(value))
    .map(({ where, field, value }) => `${where}.${field}: ${value}`)
}

describe('curriculum content hygiene', () => {
  test('no text contains control characters (a sign of a broken escape such as "\\frac")', () => {
    expect(offenders((value) => !hasControlChar(value))).toEqual([])
  })

  test('math delimiters are balanced in every text', () => {
    expect(offenders((value) => value.split('$').length % 2 === 1)).toEqual([])
  })

  test('labels are plain text and wrong examples contain LaTeX', () => {
    expect(COMMON_ERRORS.filter((e) => e.label.includes('$')).map((e) => e.id)).toEqual([])
    expect(
      COMMON_ERRORS.filter((e) => mathSegments(e.wrongExample).length === 0).map((e) => e.id),
    ).toEqual([])
  })

  test('math segments are ASCII and every LaTeX command keeps its backslash', () => {
    const isCleanMath = (math: string) => /^[\x20-\x7e]*$/.test(math) && !BARE_COMMAND.test(math)

    expect(offenders((value) => mathSegments(value).every(isCleanMath))).toEqual([])
  })
})

describe('lookup helpers', () => {
  test('getTopic and getSkill return undefined for unknown ids', () => {
    expect(getTopic('g6.khong-co')).toBeUndefined()
    expect(getSkill('g6.luy-thua.khong-co')).toBeUndefined()
    expect(getError('g6.luy-thua.err.khong-co')).toBeUndefined()
  })

  test('getSkillsByTopic keeps textbook order and returns [] for unknown topics', () => {
    expect(getSkillsByTopic('g6.luy-thua')).toEqual(getTopic('g6.luy-thua')?.skills)
    expect(getSkillsByTopic('g6.khong-co')).toEqual([])
  })

  test('getErrorsByTopic is the union of the errors of its skills', () => {
    for (const topic of TOPICS) {
      const fromSkills = topic.skills.flatMap((skill) => getErrorsBySkill(skill.id))
      expect(getErrorsByTopic(topic.id)).toEqual(fromSkills)
    }
    expect(getErrorsByTopic('g6.khong-co')).toEqual([])
  })

  test('isValidSkillId accepts only skill ids', () => {
    expect(isValidSkillId('g6.luy-thua.nhan-cung-co-so')).toBe(true)
    expect(isValidSkillId('g6.luy-thua')).toBe(false)
    expect(isValidSkillId('g6.luy-thua.err.nham-voi-phep-nhan')).toBe(false)
  })

  test('getCurriculum groups topics by grade 6–9', () => {
    const { grades } = getCurriculum()

    expect(grades.map((g) => g.grade)).toEqual([6, 7, 8, 9])
    expect(grades.flatMap((g) => g.topics)).toEqual(TOPICS)
  })

  test('data is frozen so callers cannot mutate it', () => {
    const topic = getTopic('g6.luy-thua')

    expect(Object.isFrozen(TOPICS)).toBe(true)
    expect(Object.isFrozen(topic)).toBe(true)
    expect(Object.isFrozen(topic?.skills)).toBe(true)
    expect(Object.isFrozen(COMMON_ERRORS[0])).toBe(true)
  })
})

afterAll(() => {
  const lines = ([6, 7, 8, 9] as const).map((grade) => {
    const topics = getTopicsByGrade(grade)
    const skills = topics.flatMap((t) => t.skills)
    const errors = skills.flatMap((s) => getErrorsBySkill(s.id))
    return `  Lớp ${grade}: ${topics.length} chủ đề · ${skills.length} kỹ năng · ${errors.length} lỗi`
  })
  console.log(
    [
      `Chương trình Toán 6–9: ${TOPICS.length} chủ đề · ${SKILLS.length} kỹ năng · ${COMMON_ERRORS.length} lỗi thường gặp`,
      ...lines,
    ].join('\n'),
  )
})
