import type { Grade } from '@dvs/shared'

export type { CommonError, Curriculum, Grade, Skill, Topic } from '@dvs/shared'

/**
 * Kiểu dùng khi SOẠN dữ liệu chương trình. Mã đầy đủ được ghép tự động:
 * - chủ đề: `g<lớp>.<slug>`             ví dụ `g6.luy-thua`
 * - kỹ năng: `<mã chủ đề>.<slug>`       ví dụ `g6.luy-thua.nhan-cung-co-so`
 * - lỗi:     `<mã chủ đề>.err.<slug>`   ví dụ `g6.luy-thua.err.nham-voi-phep-nhan`
 * Slug là kebab-case không dấu và KHÔNG được đổi sau khi phát hành (dữ liệu đã lưu tham chiếu tới).
 *
 * Quy ước nội dung: `label` là văn bản thuần (hiện trên chip, không dùng `$`);
 * `wrongExample` luôn có công thức LaTeX trong `$...$`; số thập phân viết `3{,}5`.
 */
export interface ErrorDef {
  readonly slug: string
  /** Tên lỗi ngắn, văn bản thuần. */
  readonly label: string
  /** Ví dụ bài làm sai, có LaTeX. */
  readonly wrongExample: string
  /** Cách nhắc ngắn, giọng gia sư. */
  readonly tip: string
}

export interface SkillDef {
  readonly slug: string
  /** Tên kỹ năng cụ thể, kiểm tra được bằng một câu hỏi. */
  readonly title: string
  readonly description: string
  /** Một câu hỏi mẫu tiêu biểu. */
  readonly examplePattern: string
  readonly errors: readonly ErrorDef[]
}

export interface TopicDef {
  readonly slug: string
  readonly title: string
  readonly skills: readonly SkillDef[]
}

/** Các chủ đề của một lớp, theo thứ tự sách giáo khoa Kết nối tri thức. */
export interface GradeDef {
  readonly grade: Grade
  readonly topics: readonly TopicDef[]
}
