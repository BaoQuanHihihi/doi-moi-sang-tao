import { move } from '@dnd-kit/helpers'
import { DragDropProvider } from '@dnd-kit/react'
import { useSortable } from '@dnd-kit/react/sortable'
import { type ExamDetail, LEVEL_LABELS, QUESTION_TYPE_LABELS, type Question } from '@dvs/shared'
import { cn } from 'cn'
import { GripVertical } from 'lucide-react'
import type { ReactNode } from 'react'
import { dragDropOptions } from '@/lib/dnd'
import { type ChoiceColumns, QuestionBody } from './QuestionBody'
import { examSections } from './questionList'
import { VerifyMark, VerifyNote } from './VerifyMark'

const SECTION_NUMERALS = ['I', 'II'] as const

export interface PaperProps {
  detail: ExamDetail
  columns: ChoiceColumns
  showAnswers: boolean
  /** Các bước giải của AI theo mã câu. */
  works: ReadonlyMap<string, string>
  onEditQuestion: (id: string) => void
}

function PaperHead({ detail, showAnswers }: Pick<PaperProps, 'detail' | 'showAnswers'>) {
  const { exam, student } = detail
  return (
    <header className="mb-5">
      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-1">
        <p className="flex min-w-52 flex-1 items-baseline gap-1.5">
          Họ tên:
          <span className="flex-1 border-b border-dotted border-ink pl-1 font-semibold">
            {student.name}
          </span>
        </p>
        <p className="flex items-baseline gap-1.5">
          Lớp:
          <span className="min-w-10 border-b border-dotted border-ink px-1 text-center font-semibold">
            {student.grade}
          </span>
        </p>
        <p className="flex items-baseline gap-1.5">
          Ngày:
          <span className="min-w-28 border-b border-dotted border-ink">&nbsp;</span>
        </p>
      </div>
      <h2 className="mt-5 text-center text-[1.3em] leading-snug font-bold text-balance">
        {exam.title}
      </h2>
      {showAnswers && <p className="mt-0.5 text-center italic">Đáp án và lời giải</p>}
    </header>
  )
}

interface QuestionItemProps extends PaperProps {
  question: Question
  number: number
}

function QuestionItem({
  question,
  number,
  columns,
  showAnswers,
  works,
  onEditQuestion,
}: QuestionItemProps) {
  return (
    <>
      <VerifyMark question={question} />
      <QuestionBody
        number={number}
        question={question}
        columns={columns}
        showAnswer={showAnswers}
      />
      <VerifyNote
        question={question}
        work={works.get(question.id)}
        onEdit={() => onEditQuestion(question.id)}
      />
    </>
  )
}

/** Trang đề để đọc và in: chia phần trắc nghiệm, tự luận. */
function ReadingList(props: PaperProps) {
  const { questions } = props.detail.exam
  const sections = examSections(questions)
  return sections.map(({ type, questions: items }, index) => (
    <section key={type ?? 'all'} className="mt-5 first-of-type:mt-0">
      {type && sections.length > 1 && (
        <h3 className="mb-2 break-after-avoid font-bold">
          Phần {SECTION_NUMERALS[index]}. {QUESTION_TYPE_LABELS[type]}
        </h3>
      )}
      <ol className="grid gap-4 print:block print:space-y-3">
        {items.map((question) => (
          <li key={question.id} className="relative break-inside-avoid">
            <QuestionItem {...props} question={question} number={questions.indexOf(question) + 1} />
          </li>
        ))}
      </ol>
    </section>
  ))
}

/** Một câu ở chế độ sửa: cả khối là nút mở ngăn sửa, tay cầm bên trái để kéo. */
function SortableQuestion(props: QuestionItemProps & { index: number; canSort: boolean }) {
  const { question, number, index, canSort, onEditQuestion } = props
  const { ref, handleRef, isDragging } = useSortable({
    id: question.id,
    index,
    disabled: !canSort,
    data: { label: `câu ${number}` },
  })
  return (
    <li
      ref={ref}
      className={cn(
        'group relative rounded-sm bg-sheet py-3 pr-3 pl-12 ring-1 ring-rule transition-shadow hover:ring-2 hover:ring-ink print:p-0 print:ring-0',
        isDragging && 'z-20 shadow-pop ring-2 ring-ink',
      )}
    >
      <button
        type="button"
        aria-label={`Sửa câu ${number}`}
        // Nằm trên chữ: KaTeX đặt vị trí riêng cho từng ký hiệu nên sẽ che mất nút nếu để cùng lớp.
        className="absolute inset-0 z-[1] rounded-sm"
        onClick={() => onEditQuestion(question.id)}
      />
      <button
        ref={handleRef}
        type="button"
        // Không dùng `disabled`: vừa thả câu bằng bàn phím thì nút sẽ mất focus.
        aria-disabled={!canSort}
        aria-label={`Kéo để đổi chỗ câu ${number}`}
        className="absolute top-1 left-0.5 z-10 grid size-11 cursor-grab touch-none place-items-center rounded-md text-ink-soft hover:text-ink active:cursor-grabbing print:hidden"
      >
        <GripVertical className="size-5" aria-hidden />
      </button>
      <p className="mb-1 font-sans text-xs font-medium text-ink-soft print:hidden">
        {QUESTION_TYPE_LABELS[question.type]}, {LEVEL_LABELS[question.level].toLowerCase()}
      </p>
      <QuestionItem {...props} />
    </li>
  )
}

interface EditingListProps extends PaperProps {
  canSort: boolean
  onReorder: (ids: string[]) => void
}

function EditingList({ canSort, onReorder, ...props }: EditingListProps) {
  const { questions } = props.detail.exam
  return (
    <DragDropProvider
      {...dragDropOptions}
      onDragEnd={(event) => {
        if (event.canceled) return
        const ids = questions.map((question) => question.id)
        const next = move(ids, event)
        if (next.some((id, index) => id !== ids[index])) onReorder(next)
      }}
    >
      <ol className="grid gap-3">
        {questions.map((question, index) => (
          <SortableQuestion
            key={question.id}
            {...props}
            question={question}
            number={index + 1}
            index={index}
            canSort={canSort}
          />
        ))}
      </ol>
    </DragDropProvider>
  )
}

interface ExamPaperProps extends EditingListProps {
  isEditing: boolean
  /** Nút thêm câu ở cuối trang khi đang sửa. */
  footer?: ReactNode
}

/** Tờ đề A4: lề 2 cm, chữ có chân; khi in chỉ còn đúng tờ giấy này. */
export function ExamPaper({ isEditing, footer, canSort, onReorder, ...props }: ExamPaperProps) {
  return (
    <article
      aria-label="Trang đề"
      className="light-paper exam-paper mx-auto w-full max-w-[210mm] rounded-sheet border border-rule px-4 py-6 shadow-sheet sm:px-[2cm] sm:py-[1.8cm] lg:min-h-[297mm] print:min-h-0 print:max-w-none print:border-0 print:p-0 print:shadow-none"
    >
      <PaperHead detail={props.detail} showAnswers={props.showAnswers} />
      {isEditing ? (
        <EditingList {...props} canSort={canSort} onReorder={onReorder} />
      ) : (
        <ReadingList {...props} />
      )}
      {footer}
    </article>
  )
}
