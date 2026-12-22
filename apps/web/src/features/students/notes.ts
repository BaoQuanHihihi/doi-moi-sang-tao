import type { StudentNotes } from '@dvs/shared'

interface NoteField {
  key: keyof StudentNotes
  label: string
  placeholder: string
}

/** Bốn ô ghi chú của hồ sơ (F02), dùng chung cho biểu mẫu và phần sửa tại chỗ. */
export const NOTE_FIELDS: readonly NoteField[] = [
  {
    key: 'level',
    label: 'Mức học hiện tại',
    placeholder: 'Ví dụ: Khá, giữa kỳ được 6,5. Vững phân số, chưa học hằng đẳng thức.',
  },
  {
    key: 'commonMistakes',
    label: 'Lỗi hay mắc',
    placeholder: 'Ví dụ: Quên đổi dấu khi chuyển vế, nhầm 2⁵ thành 2 × 5.',
  },
  {
    key: 'attitude',
    label: 'Thái độ khi học',
    placeholder: 'Ví dụ: Làm nhanh nhưng ẩu, gặp bài dài là nản.',
  },
  {
    key: 'goal',
    label: 'Mục tiêu và thời hạn',
    placeholder: 'Ví dụ: 8 điểm bài giữa kỳ tháng 3.',
  },
]
