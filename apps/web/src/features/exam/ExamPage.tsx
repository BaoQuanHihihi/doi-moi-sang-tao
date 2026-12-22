import { EXAM_MAX_QUESTIONS, type ExamDetail, type QuestionEdit } from '@dvs/shared'
import { Link, useNavigate } from '@tanstack/react-router'
import { ClipboardCheck, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { MathText } from '@/components/math/MathText'
import { Button } from '@/components/ui/button'
import { ExamGate } from './ExamGate'
import { ExamHeader } from './ExamHeader'
import { ExamPaper } from './ExamPaper'
import { ExamToolbar } from './ExamToolbar'
import type { ChoiceColumns } from './QuestionBody'
import { QuestionDrawer } from './QuestionDrawer'
import { reorder, toQuestionEdit, withoutQuestion, withQuestion } from './questionList'
import { RegradeNotice } from './RegradeNotice'
import { useSaveQuestions, useVerifyExam } from './useExamActions'
import { usePrint } from './usePrint'

/** Ngăn sửa: `questionId` là `null` khi thêm câu mới; `session` tăng mỗi lần mở để bắt đầu bản nháp mới. */
interface DrawerState {
  open: boolean
  questionId: string | null
  session: number
}

function HeaderActions({ detail }: { detail: ExamDetail }) {
  const params = { id: detail.exam.id }
  if (!detail.grading) {
    return (
      <Button asChild>
        <Link to="/de/$id/cham" params={params}>
          <ClipboardCheck aria-hidden />
          Chấm bài
        </Link>
      </Button>
    )
  }
  return (
    <>
      <Button asChild variant="outline">
        <Link to="/de/$id/cham" params={params}>
          Sửa kết quả chấm
        </Link>
      </Button>
      <Button asChild>
        <Link to="/de/$id/ket-qua" params={params}>
          Xem kết quả
        </Link>
      </Button>
    </>
  )
}

const REGRADE_TOAST_MS = 12_000

/** AI hiểu ghi chú thế nào, đã điều chỉnh ra sao (F03). */
function Rationale({ items }: { items: readonly string[] }) {
  if (items.length === 0) return null
  return (
    <details className="mx-auto -mt-2 mb-3 max-w-[210mm] print:hidden">
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold underline underline-offset-4">
        Vì sao AI soạn đề này?
      </summary>
      <ul className="max-w-[68ch] list-disc space-y-1 pl-5 text-sm">
        {items.map((item) => (
          <li key={item} className="text-pretty">
            <MathText>{item}</MathText>
          </li>
        ))}
      </ul>
    </details>
  )
}

function ExamWorkspace({ detail }: { detail: ExamDetail }) {
  const { exam, grading } = detail
  const { questions } = exam
  const navigate = useNavigate()
  const [showAnswers, setShowAnswers] = useState(false)
  const [columns, setColumns] = useState<ChoiceColumns>(2)
  const [isEditing, setIsEditing] = useState(false)
  const [drawer, setDrawer] = useState<DrawerState>({ open: false, questionId: null, session: 0 })
  const openerRef = useRef<HTMLElement | null>(null)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const { printing, print } = usePrint()
  const verify = useVerifyExam(exam.id)
  const save = useSaveQuestions(exam.id)
  // Đang lưu thứ tự mới thì ngăn sửa vẫn dùng bình thường.
  const isSavingQuestion = save.isPending && !save.variables.optimistic

  const openDrawer = (questionId: string | null) => {
    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setDrawer(({ session }) => ({ open: true, questionId, session: session + 1 }))
  }
  const closeDrawer = () => setDrawer((current) => ({ ...current, open: false }))

  const saveQuestion = (edit: QuestionEdit) =>
    save.mutate(
      { edits: withQuestion(questions, edit) },
      {
        onSuccess: ({ regradeNeeded }) => {
          closeDrawer()
          if (regradeNeeded) {
            toast.warning('Đã lưu câu hỏi. Đề này đã chấm, nên xem lại kết quả chấm.', {
              duration: REGRADE_TOAST_MS,
              action: {
                label: 'Xem lại',
                onClick: () => void navigate({ to: '/de/$id/cham', params: { id: exam.id } }),
              },
            })
          } else toast.success('Đã lưu câu hỏi')
        },
      },
    )

  const deleteQuestion = async (id: string) => {
    await save.mutateAsync({ edits: withoutQuestion(questions, id) })
    // Nút đã mở ngăn sửa mất theo câu vừa xóa.
    openerRef.current = addButtonRef.current
    closeDrawer()
    toast.success('Đã xóa câu')
  }

  const applyOrder = (ids: string[]) => {
    const optimistic = reorder(questions, ids)
    save.mutate({ edits: optimistic.map(toQuestionEdit), optimistic })
  }

  const edited = questions.find((question) => question.id === drawer.questionId)
  const works = new Map(
    (verify.data?.items ?? []).flatMap(({ questionId, work }): [string, string][] =>
      work ? [[questionId, work]] : [],
    ),
  )

  return (
    <>
      <ExamHeader
        detail={detail}
        actions={<HeaderActions detail={detail} />}
        className="mx-auto max-w-[210mm]"
      />
      <ExamToolbar
        detail={detail}
        showAnswers={showAnswers}
        onShowAnswersChange={setShowAnswers}
        columns={columns}
        onColumnsChange={setColumns}
        isEditing={isEditing}
        onEditingChange={setIsEditing}
        isVerifying={verify.isPending}
        onVerify={() => verify.mutate()}
        onPrint={(kind) => void print(kind)}
      />
      <RegradeNotice detail={detail} className="mx-auto max-w-[210mm]" />
      <Rationale items={exam.rationale} />
      <ExamPaper
        detail={detail}
        columns={columns}
        showAnswers={printing === null ? showAnswers : printing === 'answers'}
        works={works}
        isEditing={isEditing && printing === null}
        canSort={!save.isPending}
        onReorder={applyOrder}
        onEditQuestion={openDrawer}
        footer={
          isEditing && (
            <div className="mt-4 font-sans text-sm print:hidden">
              {grading ? (
                <p className="text-pretty text-ink-soft">
                  Đề đã chấm nên không thêm hoặc xóa câu được. Bạn vẫn sửa được nội dung từng câu.
                </p>
              ) : questions.length >= EXAM_MAX_QUESTIONS ? (
                <p className="text-ink-soft">Đề đã đủ {EXAM_MAX_QUESTIONS} câu, mức tối đa.</p>
              ) : (
                <Button ref={addButtonRef} variant="outline" onClick={() => openDrawer(null)}>
                  <Plus aria-hidden />
                  Thêm câu hỏi
                </Button>
              )}
            </div>
          )
        }
      />
      <QuestionDrawer
        key={drawer.session}
        open={drawer.open}
        onClose={closeDrawer}
        detail={detail}
        question={edited}
        number={edited ? questions.indexOf(edited) + 1 : questions.length + 1}
        isSaving={isSavingQuestion}
        onSave={saveQuestion}
        onDelete={deleteQuestion}
        returnFocusRef={openerRef}
      />
    </>
  )
}

/** Xem, sửa, in và kiểm tra chéo một đề (F05, F06). */
export function ExamPage({ examId }: { examId: string }) {
  return (
    <ExamGate examId={examId}>
      {(detail) => <ExamWorkspace key={detail.exam.id} detail={detail} />}
    </ExamGate>
  )
}
