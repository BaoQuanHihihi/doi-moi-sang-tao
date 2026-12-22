/** Câu tóm tắt từng bước của trình soạn đề, hiện khi bước đã gập lại và ở bản xem trước. */
import { LEVEL_LABELS, LevelSchema, type Mix, mixTotal, type Topic } from '@dvs/shared'
import { type ExamDraft, levelTotal, pickedTopics } from './draft'

/** "3 dễ, 3 trung bình, 2 khó" (bỏ mức không có câu nào). */
export const describeLevels = (mix: Mix): string =>
  LevelSchema.options
    .filter((level) => levelTotal(mix, level) > 0)
    .map((level) => `${levelTotal(mix, level)} ${LEVEL_LABELS[level].toLowerCase()}`)
    .join(', ')

export const describeMix = (mix: Mix): string => {
  const total = mixTotal(mix)
  return total === 0 ? 'Chưa có câu nào' : `${total} câu: ${describeLevels(mix)}`
}

/** Tên từng phần nội dung đã chọn, kèm số kỹ năng nếu chỉ chọn một phần chủ đề. */
export function describeContent(draft: ExamDraft, topics: readonly Topic[]): string[] {
  const picked = pickedTopics(topics, draft.skillIds).map((topic) => {
    const count = topic.skills.filter((skill) => draft.skillIds.includes(skill.id)).length
    return count === topic.skills.length
      ? topic.title
      : `${topic.title} (${count}/${topic.skills.length} kỹ năng)`
  })
  const custom = draft.customTopic.trim()
  return custom ? [...picked, custom] : picked
}

export function describeOptions(draft: ExamDraft, fileCount: number): string {
  const parts = [
    draft.focusText.trim() && 'có điểm cần tập trung',
    draft.requestText.trim() && 'có yêu cầu riêng',
    fileCount > 0 && `${fileCount} file đính kèm`,
    draft.deep && 'soạn kỹ',
  ].filter((part): part is string => Boolean(part))
  const text = parts.join(', ')
  return text ? text.charAt(0).toLocaleUpperCase('vi') + text.slice(1) : 'Không có yêu cầu thêm'
}
