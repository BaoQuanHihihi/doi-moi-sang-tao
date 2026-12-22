/**
 * Schema Drizzle (SQLite/libSQL) – docs/02 §4.
 * Quy ước: JSON lưu dạng text (mode json); mốc thời gian là số nguyên mili giây.
 * Bảng của Better Auth dùng `timestamp_ms` vì thư viện trao đổi bằng `Date`.
 * File này chỉ import type từ @dvs/shared để drizzle-kit nạp được mà không cần biên dịch workspace.
 */
import type {
  AddressTerm,
  AiMode,
  ChoiceLetter,
  Distractors,
  ExamKind,
  Fit,
  Grade,
  GradingSource,
  Level,
  Mix,
  QuestionType,
  ReportSummary,
  ResultStatus,
  StudentNotes,
  VerifyStatus,
} from '@dvs/shared'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

const timestampMs = (name: string) => integer(name, { mode: 'timestamp_ms' })

// ───────────────────────── Better Auth ─────────────────────────

export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  image: text('image'),
  /** Xưng hô mặc định trong báo cáo gửi phụ huynh (F16). */
  addressTerm: text('address_term').$type<AddressTerm>().notNull().default('cô'),
  createdAt: timestampMs('created_at').notNull(),
  updatedAt: timestampMs('updated_at').notNull(),
})

export const session = sqliteTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestampMs('expires_at').notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestampMs('created_at').notNull(),
    updatedAt: timestampMs('updated_at').notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (table) => [index('session_user_id_idx').on(table.userId)],
)

export const account = sqliteTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestampMs('access_token_expires_at'),
    refreshTokenExpiresAt: timestampMs('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestampMs('created_at').notNull(),
    updatedAt: timestampMs('updated_at').notNull(),
  },
  (table) => [index('account_user_id_idx').on(table.userId)],
)

export const verification = sqliteTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestampMs('expires_at').notNull(),
    createdAt: timestampMs('created_at').notNull(),
    updatedAt: timestampMs('updated_at').notNull(),
  },
  (table) => [index('verification_identifier_idx').on(table.identifier)],
)

// ───────────────────────── Bảng nghiệp vụ ─────────────────────────

export const students = sqliteTable(
  'students',
  {
    id: text('id').primaryKey(),
    tutorId: text('tutor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    grade: integer('grade').$type<Grade>().notNull(),
    notes: text('notes', { mode: 'json' }).$type<StudentNotes>().notNull(),
    avatarColor: text('avatar_color').notNull(),
    archivedAt: integer('archived_at'),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [index('students_tutor_id_idx').on(table.tutorId)],
)

export const exams = sqliteTable(
  'exams',
  {
    id: text('id').primaryKey(),
    tutorId: text('tutor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    studentId: text('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    kind: text('kind').$type<ExamKind>().notNull(),
    title: text('title').notNull(),
    gradeOfContent: integer('grade_of_content').$type<Grade>().notNull(),
    topicIds: text('topic_ids', { mode: 'json' }).$type<string[]>().notNull(),
    /** Chủ đề gia sư tự nhập ("Nội dung khác"), thêm so với docs/02 §4 theo schema `Exam.customTopic`. */
    customTopic: text('custom_topic'),
    skillIds: text('skill_ids', { mode: 'json' }).$type<string[]>().notNull(),
    mix: text('mix', { mode: 'json' }).$type<Mix>().notNull(),
    focusText: text('focus_text'),
    requestText: text('request_text'),
    attachments: text('attachments', { mode: 'json' }).$type<string[]>().notNull(),
    rationale: text('rationale', { mode: 'json' }).$type<string[]>().notNull(),
    suggestionReasons: text('suggestion_reasons', { mode: 'json' }).$type<string[]>().notNull(),
    provider: text('provider').$type<AiMode>(),
    model: text('model'),
    deep: integer('deep', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [
    index('exams_student_id_created_at_idx').on(table.studentId, table.createdAt),
    index('exams_tutor_id_idx').on(table.tutorId),
  ],
)

export const questions = sqliteTable(
  'questions',
  {
    id: text('id').primaryKey(),
    examId: text('exam_id')
      .notNull()
      .references(() => exams.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    type: text('type').$type<QuestionType>().notNull(),
    level: text('level').$type<Level>().notNull(),
    skillId: text('skill_id').notNull(),
    target: text('target'),
    text: text('text').notNull(),
    choices: text('choices', { mode: 'json' }).$type<string[]>(),
    answer: text('answer').notNull(),
    solution: text('solution').notNull(),
    distractors: text('distractors', { mode: 'json' }).$type<Distractors>(),
    figureSvg: text('figure_svg'),
    verifyStatus: text('verify_status').$type<VerifyStatus>().notNull().default('none'),
    verifyAiAnswer: text('verify_ai_answer'),
    /** Câu gốc khi lấy từ ngân hàng; không ràng buộc khóa ngoại vì nguồn có thể là dữ liệu mẫu. */
    sourceQuestionId: text('source_question_id'),
  },
  (table) => [index('questions_exam_id_position_idx').on(table.examId, table.position)],
)

export const gradings = sqliteTable('gradings', {
  id: text('id').primaryKey(),
  examId: text('exam_id')
    .notNull()
    .unique()
    .references(() => exams.id, { onDelete: 'cascade' }),
  fit: text('fit').$type<Fit>().notNull(),
  durationSec: integer('duration_sec').notNull(),
  gradedAt: integer('graded_at').notNull(),
  source: text('source').$type<GradingSource>().notNull().default('manual'),
})

export const questionResults = sqliteTable(
  'question_results',
  {
    id: text('id').primaryKey(),
    gradingId: text('grading_id')
      .notNull()
      .references(() => gradings.id, { onDelete: 'cascade' }),
    questionId: text('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    status: text('status').$type<ResultStatus>().notNull(),
    note: text('note'),
    chosenOption: text('chosen_option').$type<ChoiceLetter>(),
    errorId: text('error_id'),
  },
  (table) => [
    index('question_results_grading_id_idx').on(table.gradingId),
    uniqueIndex('question_results_grading_question_idx').on(table.gradingId, table.questionId),
  ],
)

export const analyses = sqliteTable(
  'analyses',
  {
    id: text('id').primaryKey(),
    examId: text('exam_id')
      .notNull()
      .references(() => exams.id, { onDelete: 'cascade' }),
    overview: text('overview').notNull(),
    patterns: text('patterns', { mode: 'json' }).$type<string[]>().notNull(),
    nextSuggestion: text('next_suggestion').notNull(),
    items: text('items', { mode: 'json' }).$type<Record<string, string>>().notNull(),
    provider: text('provider').$type<AiMode>().notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('analyses_exam_id_created_at_idx').on(table.examId, table.createdAt)],
)

export const verifications = sqliteTable(
  'verifications',
  {
    id: text('id').primaryKey(),
    examId: text('exam_id')
      .notNull()
      .references(() => exams.id, { onDelete: 'cascade' }),
    signature: text('signature').notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('verifications_exam_id_idx').on(table.examId)],
)

export const reports = sqliteTable(
  'reports',
  {
    id: text('id').primaryKey(),
    tutorId: text('tutor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    studentId: text('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    periodStart: integer('period_start').notNull(),
    periodEnd: integer('period_end').notNull(),
    summary: text('summary', { mode: 'json' }).$type<ReportSummary>().notNull(),
    message: text('message').notNull(),
    shareToken: text('share_token'),
    revokedAt: integer('revoked_at'),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('reports_share_token_idx').on(table.shareToken),
    index('reports_student_id_idx').on(table.studentId),
  ],
)

export const customErrors = sqliteTable(
  'custom_errors',
  {
    id: text('id').primaryKey(),
    tutorId: text('tutor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    skillId: text('skill_id').notNull(),
    label: text('label').notNull(),
    /** Đặt tên cột theo schema `CustomError.wrongExample` (docs/02 §4 ghi `example`). */
    wrongExample: text('wrong_example'),
    tip: text('tip'),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('custom_errors_tutor_id_idx').on(table.tutorId)],
)

export const aiUsage = sqliteTable(
  'ai_usage',
  {
    id: text('id').primaryKey(),
    tutorId: text('tutor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    provider: text('provider').$type<AiMode>().notNull(),
    model: text('model').notNull(),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('ai_usage_tutor_id_created_at_idx').on(table.tutorId, table.createdAt)],
)
