import type { StudentSummary } from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { studentsQuery } from '@/lib/queries'

/** Khớp giới hạn của `ComposeExamSchema`. */
const TITLE_MAX = 200

interface PaperHeadProps {
  studentId: string | null
  onStudentChange: (id: string | null) => void
  title: string
  /** Tên dùng khi để trống ô tên. */
  suggestedTitle: string
  onTitleChange: (title: string) => void
}

function studentHint(students: readonly StudentSummary[] | undefined, isError: boolean): string {
  if (isError && !students) return 'Chưa tải được danh sách'
  return students?.length === 0 ? 'Chưa có học sinh nào' : 'Chọn học sinh'
}

/** Đầu tờ đề cũng là biểu mẫu: chọn em ở dòng "Họ tên", gõ tên đề ngay chỗ tên đề. */
export function PaperHead({
  studentId,
  onStudentChange,
  title,
  suggestedTitle,
  onTitleChange,
}: PaperHeadProps) {
  const id = useId()
  const { data: students, isError } = useQuery(studentsQuery)
  const student = students?.find((entry) => entry.id === studentId)
  return (
    <header>
      <div className="flex items-baseline gap-x-4">
        <label htmlFor={id} className="shrink-0">
          Họ tên:
        </label>
        <span className="relative -ml-2.5 min-w-0 flex-1">
          <select
            id={id}
            value={student?.id ?? ''}
            disabled={!students?.length}
            onChange={({ target }) => onStudentChange(target.value || null)}
            className="h-11 w-full cursor-pointer appearance-none truncate rounded-none border-b border-dotted border-ink bg-transparent pr-7 pl-1 font-semibold hover:bg-paper-deep disabled:cursor-default"
          >
            <option value="">{studentHint(students, isError)}</option>
            {students?.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-1 size-4 -translate-y-1/2 text-ink-soft"
            aria-hidden
          />
        </span>
        <p className="flex shrink-0 items-baseline gap-1.5">
          Lớp:
          <span className="min-w-9 border-b border-dotted border-ink px-1 text-center font-semibold">
            {student?.grade ?? <>&nbsp;</>}
          </span>
        </p>
      </div>
      <textarea
        aria-label="Tên đề"
        rows={1}
        maxLength={TITLE_MAX}
        placeholder={suggestedTitle}
        value={title}
        // Tên đề là một dòng chữ liền; Enter không được chèn dòng mới.
        onChange={({ target }) => onTitleChange(target.value.replaceAll('\n', ' '))}
        className="mt-3 field-sizing-content min-h-11 w-full resize-none rounded-sm bg-transparent px-2 py-1.5 text-center text-[1.2em] leading-snug font-bold text-balance placeholder:text-ink hover:bg-paper-deep focus:bg-paper-deep focus:placeholder:opacity-45"
      />
    </header>
  )
}
