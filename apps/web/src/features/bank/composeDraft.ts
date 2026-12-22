/** Đề đang ghép từ ngân hàng (F11): logic thuần, không đụng tới giao diện. */
import {
  type BankItem,
  type ComposeExam,
  EXAM_MAX_QUESTIONS,
  EXAM_MIN_QUESTIONS,
} from '@dvs/shared'

export interface ComposeDraft {
  /** Trống thì dùng tên gợi ý. */
  title: string
  studentId: string | null
  items: readonly BankItem[]
}

export const EMPTY_DRAFT: ComposeDraft = { title: '', studentId: null, items: [] }

export const isFull = (items: readonly BankItem[]): boolean => items.length >= EXAM_MAX_QUESTIONS

/** Chèn câu vào vị trí `index`. Câu đã có trong đề, hoặc đề đã đủ câu, thì giữ nguyên. */
export function insertItem(
  items: readonly BankItem[],
  item: BankItem,
  index: number,
): readonly BankItem[] {
  if (isFull(items) || items.some(({ id }) => id === item.id)) return items
  return items.toSpliced(index, 0, item)
}

/**
 * Bấm "Thêm": câu mới đứng cuối nhóm cùng loại, trắc nghiệm trước tự luận, giống lúc thêm câu ở
 * trang đề. Nhờ vậy đề ghép xong tự chia thành phần I và phần II.
 */
export function addItem(items: readonly BankItem[], item: BankItem): readonly BankItem[] {
  const lastSameType = items.findLastIndex(({ type }) => type === item.type)
  const index = lastSameType >= 0 ? lastSameType + 1 : item.type === 'mcq' ? 0 : items.length
  return insertItem(items, item, index)
}

export const removeItem = (items: readonly BankItem[], id: string): readonly BankItem[] =>
  items.filter((item) => item.id !== id)

export function reorderItems(
  items: readonly BankItem[],
  ids: readonly string[],
): readonly BankItem[] {
  const byId = new Map(items.map((item) => [item.id, item]))
  return ids.flatMap((id) => byId.get(id) ?? [])
}

/** Tên dùng khi gia sư không đặt tên. */
export function suggestedTitle(items: readonly BankItem[]): string {
  const [first] = items
  if (!first) return 'Đề tự ghép'
  return items.every(({ topicId }) => topicId === first.topicId)
    ? `Luyện tập: ${first.topicTitle}`
    : 'Luyện tập tổng hợp'
}

/** Việc còn thiếu trước khi lưu được, hoặc `null`. */
export function missingStep({ items, studentId }: ComposeDraft): string | null {
  const lacking = EXAM_MIN_QUESTIONS - items.length
  if (lacking > 0) return `Thêm ít nhất ${lacking} câu nữa.`
  return studentId === null ? 'Chọn học sinh làm đề này.' : null
}

/** Dữ liệu gửi `POST /exams/compose`, hoặc `null` khi chưa đủ. */
export function toComposeRequest(draft: ComposeDraft): ComposeExam | null {
  const { items, studentId, title } = draft
  if (studentId === null || missingStep(draft) !== null) return null
  return {
    studentId,
    title: title.trim() || suggestedTitle(items),
    questionIds: items.map(({ id }) => id),
  }
}
