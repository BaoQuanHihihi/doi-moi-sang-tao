/**
 * Kiểu đầu vào của các hàm thuần trong @dvs/core.
 * Chỉ khai báo những trường hàm thực sự đọc (dạng `Pick` của type trong @dvs/shared),
 * nên `Exam`, `Grading`, `Question`… đầy đủ từ API/CSDL truyền vào được nguyên trạng.
 */
import type { AnalysisOutput, Exam, Fit, Grading, Question, QuestionResult } from '@dvs/shared'

/** Phần của câu hỏi mà logic thống kê và tóm tắt cần đọc. */
export type QuestionRef = Pick<Question, 'id' | 'level' | 'skillId'>

/** Kết quả một câu: đủ để thống kê. */
export type ResultRef = Pick<QuestionResult, 'questionId' | 'status'>

/**
 * Một đề đã chấm kèm kết quả chấm và (nếu có) bản phân tích AI.
 *
 * `fit` được phép vắng mặt dù schema chấm bài bắt buộc (R2): F04 vẫn mô tả nhánh
 * "chưa đánh giá độ vừa sức → dựa vào tỉ lệ đúng", dùng cho dữ liệu cũ hoặc nhập tay.
 */
export interface GradedExam {
  exam: Pick<Exam, 'id' | 'title'> &
    Partial<Pick<Exam, 'topicIds' | 'customTopic'>> & { questions: readonly QuestionRef[] }
  grading: Pick<Grading, 'gradedAt'> & {
    fit?: Fit | null
    results: readonly (ResultRef & Partial<Pick<QuestionResult, 'note' | 'errorId'>>)[]
  }
  analysis?: Pick<AnalysisOutput, 'overview' | 'patterns'> | null
}
