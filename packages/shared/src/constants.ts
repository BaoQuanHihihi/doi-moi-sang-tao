import type {
  AddressTerm,
  AiErrorCode,
  AiMode,
  ExamKind,
  Fit,
  Level,
  QuestionType,
  ResultStatus,
  SkillStatus,
} from './schemas/enums'

/** Email của tài khoản dùng thử (F01); web dùng để biết khi nào hiện "Khôi phục dữ liệu mẫu". */
export const DEMO_EMAIL = 'demo@devuasuc.vn'

/** Mật khẩu tối thiểu (F01) và tối đa (giới hạn mặc định của Better Auth). */
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128
export const TUTOR_NAME_MAX = 60

/** Xưng hô trong báo cáo khi gia sư chưa chọn (F16). */
export const DEFAULT_ADDRESS_TERM: AddressTerm = 'cô'

/** Số câu tối thiểu và tối đa của một đề (R1). */
export const EXAM_MIN_QUESTIONS = 3
export const EXAM_MAX_QUESTIONS = 20

/** Giới hạn độ dài trường nhập (F02, F07, F10, F12). */
export const STUDENT_NAME_MAX = 60
export const STUDENT_NOTE_MAX = 500
export const RESULT_NOTE_MAX = 300
export const PARENT_MESSAGE_MAX = 900
export const REPORT_MESSAGE_MAX = 2000
export const REPORT_PLAN_MAX = 800
/** Từ khóa tìm trong ngân hàng câu hỏi (F11). */
export const BANK_QUERY_MAX = 200
/** Lỗi riêng của gia sư (F12): mô tả, và mỗi ô ví dụ sai, cách nhắc. */
export const ERROR_LABEL_MAX = 160
export const ERROR_DETAIL_MAX = 300

/** Giới hạn đầu ra AI (F03, F08). */
export const RATIONALE_MAX_ITEMS = 3
export const ANALYSIS_PATTERNS_MAX = 4

/** Giới hạn đầu vào AI (F03, F13, F14). */
export const HISTORY_DIGEST_MAX = 4500
export const RECENT_QUESTIONS_MAX = 30
export const ATTACHMENTS_MAX = 5
export const PHOTO_IMAGES_MAX = 4
/** Đề xuất chấm ảnh có độ tin cậy dưới mức này phải được làm nổi bật để gia sư xem lại (F14). */
export const PHOTO_CONFIDENCE_MIN = 0.6

/** Giới hạn file tải lên (F13, F14). */
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024
export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024
export const PDF_MAX_PAGES = 10

/** Nhãn tiếng Việt cho các giá trị liệt kê, dùng chung cho giao diện và câu lệnh AI. */
export const LEVEL_LABELS = {
  easy: 'Dễ',
  medium: 'Trung bình',
  hard: 'Khó',
} as const satisfies Record<Level, string>

export const QUESTION_TYPE_LABELS = {
  mcq: 'Trắc nghiệm',
  essay: 'Tự luận',
} as const satisfies Record<QuestionType, string>

export const FIT_LABELS = {
  easy: 'Quá dễ',
  ok: 'Vừa sức',
  hard: 'Quá khó',
} as const satisfies Record<Fit, string>

export const RESULT_STATUS_LABELS = {
  correct: 'Đúng',
  wrong: 'Sai',
  skipped: 'Bỏ trống',
} as const satisfies Record<ResultStatus, string>

export const EXAM_KIND_LABELS = {
  diagnostic: 'Kiểm tra đầu vào',
  practice: 'Luyện theo ghi chú',
  composed: 'Đề tự ghép',
} as const satisfies Record<ExamKind, string>

export const SKILL_STATUS_LABELS = {
  untested: 'Chưa kiểm tra',
  gap: 'Đang hổng',
  filling: 'Đang lấp',
  filled: 'Đã lấp',
  solid: 'Vững',
} as const satisfies Record<SkillStatus, string>

export const AI_MODE_LABELS = {
  claude: 'Claude',
  gemini: 'Gemini',
  mock: 'Dữ liệu mẫu',
} as const satisfies Record<AiMode, string>

/** Thông báo lỗi AI chuẩn (docs/01 §6). */
export const AI_ERROR_MESSAGES = {
  rate_limited: 'Đã dùng hết lượt AI trong lúc này. Chờ một lúc rồi thử lại.',
  auth: 'Không kết nối được dịch vụ AI. Kiểm tra lại API key trong file .env.',
  invalid_output: 'Kết quả AI trả về không đúng định dạng. Bấm lại để thử lần nữa.',
  network: 'Kết nối bị gián đoạn. Bấm lại để thử lần nữa.',
  attachment: 'Không gửi được file đính kèm. Thử bỏ bớt hoặc dùng file nhỏ hơn.',
  aborted: 'Đã dừng theo yêu cầu.',
  unknown: 'Có lỗi không mong muốn khi gọi AI. Bấm lại để thử lần nữa.',
} as const satisfies Record<AiErrorCode, string>
