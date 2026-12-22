import { STUDENT_NOTE_MAX, type StudentNotes, type StudentSummary } from '@dvs/shared'
import { PencilLine } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { NOTE_FIELDS } from '../notes'
import { useUpdateStudent } from '../useStudentActions'

interface NoteEditorProps {
  labelId: string
  value: string
  placeholder: string
  /** Đang lưu chính ô này. */
  pending: boolean
  /** Đang lưu ô khác: chờ xong mới lưu tiếp, vì mỗi lần lưu gửi cả bốn ghi chú. */
  isBlocked: boolean
  onSave: (value: string) => void
  onCancel: () => void
}

function NoteEditor({
  labelId,
  value,
  placeholder,
  pending,
  isBlocked,
  onSave,
  onCancel,
}: NoteEditorProps) {
  const [text, setText] = useState(value)
  return (
    <form
      className="mt-1.5"
      onSubmit={(event) => {
        event.preventDefault()
        onSave(text.trim())
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel()
      }}
    >
      <Textarea
        // Vừa bấm sửa đúng ô này nên đưa con trỏ vào luôn.
        autoFocus
        aria-labelledby={labelId}
        maxLength={STUDENT_NOTE_MAX}
        placeholder={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="mt-2 flex gap-2">
        <Button type="submit" variant="ink" size="sm" pending={pending} disabled={isBlocked}>
          Lưu
        </Button>
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={pending}>
          Hủy
        </Button>
      </div>
    </form>
  )
}

interface NoteRowProps {
  field: (typeof NOTE_FIELDS)[number]
  value: string | undefined
  pending: boolean
  isBlocked: boolean
  /** Gọi `onSaved` khi lưu xong; thất bại thì ô vẫn mở, còn nguyên chữ đang gõ. */
  onSave: (value: string, onSaved: () => void) => void
}

/** Mỗi ô tự giữ trạng thái sửa, nên mở hoặc lưu ô này không đụng tới chữ đang gõ ở ô khác. */
function NoteRow({ field, value, pending, isBlocked, onSave }: NoteRowProps) {
  const [isEditing, setIsEditing] = useState(false)
  const labelId = useId()
  const rowRef = useRef<HTMLDivElement>(null)
  const editRef = useRef<HTMLButtonElement>(null)
  const close = () => {
    // Đang gõ ở ô khác thì không giành con trỏ. Nút Lưu bị khóa lúc chờ nên focus có thể đã rơi về `body`.
    const { activeElement } = document
    const hadFocus =
      activeElement === document.body || (rowRef.current?.contains(activeElement) ?? false)
    setIsEditing(false)
    if (hadFocus) requestAnimationFrame(() => editRef.current?.focus())
  }
  return (
    <div ref={rowRef} className="py-3 pr-2 pl-5">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <dt id={labelId} className="text-sm font-semibold">
          {field.label}
        </dt>
        {!isEditing && (
          <Button
            ref={editRef}
            variant="ghost"
            size="icon"
            className="text-ink-soft hover:text-ink"
            aria-label={`Sửa ghi chú: ${field.label}`}
            onClick={() => setIsEditing(true)}
          >
            <PencilLine aria-hidden />
          </Button>
        )}
      </div>
      <dd className="pr-3">
        {isEditing ? (
          <NoteEditor
            labelId={labelId}
            value={value ?? ''}
            placeholder={field.placeholder}
            pending={pending}
            isBlocked={isBlocked}
            onSave={(text) => (text === (value ?? '') ? close() : onSave(text, close))}
            onCancel={close}
          />
        ) : value ? (
          <p className="text-pretty whitespace-pre-line">{value}</p>
        ) : (
          <p className="text-ink-soft">Chưa ghi</p>
        )}
      </dd>
    </div>
  )
}

/** Bốn ghi chú hồ sơ, sửa từng ô tại chỗ (F02). */
export function NotesSheet({ student }: { student: StudentSummary }) {
  const [savingKey, setSavingKey] = useState<keyof StudentNotes | null>(null)
  const update = useUpdateStudent(student.id)
  const save = (key: keyof StudentNotes, value: string, onSaved: () => void) => {
    setSavingKey(key)
    update.mutate(
      { notes: { ...student.notes, [key]: value } },
      {
        onSuccess: () => {
          onSaved()
          toast.success('Đã lưu ghi chú')
        },
      },
    )
  }
  return (
    <Sheet title="Ghi chú về em">
      <dl className="divide-y divide-rule">
        {NOTE_FIELDS.map((field) => (
          <NoteRow
            key={field.key}
            field={field}
            value={student.notes[field.key]}
            pending={update.isPending && savingKey === field.key}
            isBlocked={update.isPending && savingKey !== field.key}
            onSave={(value, onSaved) => save(field.key, value, onSaved)}
          />
        ))}
      </dl>
    </Sheet>
  )
}
