import type { ExamDetail } from '@dvs/shared'
import { cn } from 'cn'
import { BadgeCheck, PencilLine, Printer } from 'lucide-react'
import { ToggleGroup } from 'radix-ui'
import { type ReactNode, useId } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { formatShortDate } from '@/lib/format'
import type { ChoiceColumns } from './QuestionBody'

const COLUMN_OPTIONS = ['1', '2'] as const

function ColumnToggle({
  value,
  onChange,
}: {
  value: ChoiceColumns
  onChange: (value: ChoiceColumns) => void
}) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label="Số cột phương án trắc nghiệm"
      value={String(value)}
      // Bấm lại cột đang chọn thì giá trị rỗng: giữ nguyên.
      onValueChange={(next) => next && onChange(next === '1' ? 1 : 2)}
      className="flex rounded-md border-[1.5px] border-rule-strong bg-sheet"
    >
      {COLUMN_OPTIONS.map((option) => (
        <ToggleGroup.Item
          key={option}
          value={option}
          className="h-10 px-3 text-sm font-medium whitespace-nowrap first:rounded-l-[5px] last:rounded-r-[5px] hover:bg-paper-deep data-[state=on]:bg-marker data-[state=on]:font-semibold data-[state=on]:text-[#1b2a41]"
        >
          {option} cột
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}

/** Một dòng tóm tắt lần kiểm tra chéo gần nhất. */
function VerifySummary({ detail }: { detail: ExamDetail }) {
  const { verification, exam } = detail
  const count = (status: string) =>
    exam.questions.filter((question) => question.verifyStatus === status).length
  const mismatches = count('mismatch')
  const unchecked = count('stale') + count('none')
  if (!verification) return <>Chưa kiểm tra đáp án lần nào.</>
  return (
    <>
      Kiểm tra ngày {formatShortDate(verification.createdAt)}: {count('match')} câu khớp
      {mismatches > 0 && (
        <>
          , <strong className="font-semibold text-gap">{mismatches} câu lệch đáp án</strong>
        </>
      )}
      {unchecked > 0 && `, ${unchecked} câu cần kiểm tra lại`}.
    </>
  )
}

interface ExamToolbarProps {
  detail: ExamDetail
  showAnswers: boolean
  onShowAnswersChange: (value: boolean) => void
  columns: ChoiceColumns
  onColumnsChange: (value: ChoiceColumns) => void
  isEditing: boolean
  onEditingChange: (value: boolean) => void
  isVerifying: boolean
  onVerify: () => void
  onPrint: (kind: 'exam' | 'answers') => void
}

const Group = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn('flex flex-wrap items-center gap-2', className)}>{children}</div>
)

/** Thanh công cụ của trang đề: cách hiện ở bên trái, việc cần làm ở bên phải. */
export function ExamToolbar(props: ExamToolbarProps) {
  const { detail, showAnswers, isEditing, isVerifying } = props
  const answersId = useId()
  return (
    <section
      aria-label="Công cụ của đề"
      className="mx-auto mb-5 max-w-[210mm] border-y border-rule py-3 print:hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Group className="gap-x-5">
          <span className="flex h-11 items-center gap-2.5">
            <Switch
              id={answersId}
              checked={showAnswers}
              onCheckedChange={props.onShowAnswersChange}
            />
            <Label htmlFor={answersId} className="flex h-11 cursor-pointer items-center">
              Hiện đáp án
            </Label>
          </span>
          <ColumnToggle value={props.columns} onChange={props.onColumnsChange} />
        </Group>
        <Group>
          <Button variant="outline" onClick={() => props.onPrint('exam')}>
            <Printer aria-hidden />
            In đề
          </Button>
          <Button variant="outline" onClick={() => props.onPrint('answers')}>
            <Printer aria-hidden />
            In đáp án
          </Button>
        </Group>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="min-w-0 flex-1 basis-56 text-sm text-ink-soft" aria-live="polite">
          {isVerifying ? (
            'AI đang giải lại từng câu để so đáp án…'
          ) : (
            <VerifySummary detail={detail} />
          )}
        </p>
        <Group>
          <Button variant="outline" pending={isVerifying} onClick={props.onVerify}>
            {!isVerifying && <BadgeCheck aria-hidden />}
            Kiểm tra đáp án
          </Button>
          <Button
            variant={isEditing ? 'ink' : 'outline'}
            onClick={() => props.onEditingChange(!isEditing)}
          >
            {!isEditing && <PencilLine aria-hidden />}
            {isEditing ? 'Xong, thôi sửa' : 'Sửa đề'}
          </Button>
        </Group>
      </div>
    </section>
  )
}
