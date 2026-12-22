import {
  type Curriculum,
  EXAM_KIND_LABELS,
  type GeneratedExamKind,
  type StudentSummary,
  type Suggestion,
} from '@dvs/shared'
import { useQuery } from '@tanstack/react-query'
import { useBlocker } from '@tanstack/react-router'
import { type ReactNode, useRef, useState } from 'react'
import { toast } from 'sonner'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { rankGaps } from '@/features/students/insights'
import { curriculumQuery, skillMapQuery, studentQuery, suggestionQuery } from '@/lib/queries'
import { ContentStep } from './ContentStep'
import { describeContent, describeMix, describeOptions } from './describe'
import {
  createDraft,
  draftIssues,
  type ExamDraft,
  parseSkillsParam,
  type StepId,
  topicsOfGrade,
  toRequest,
} from './draft'
import { ExamPreview } from './ExamPreview'
import { GeneratingScreen } from './GeneratingScreen'
import { KindStep } from './KindStep'
import { MixStep } from './MixStep'
import { OptionsStep } from './OptionsStep'
import { useGenerateExam } from './useGenerateExam'
import { useUploads } from './useUploads'
import { WizardStep } from './WizardStep'

const STEPS = ['kind', 'content', 'mix', 'options'] as const satisfies readonly StepId[]
const STEP_TITLES: Readonly<Record<StepId, string>> = {
  kind: 'Loại đề',
  content: 'Nội dung',
  mix: 'Cơ cấu câu hỏi',
  options: 'Tùy chọn',
}
const LEAVE_WARNING = 'Đề đang được soạn. Rời trang bây giờ thì đề sẽ không được lưu. Vẫn rời đi?'
const COLUMNS = 'grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(20rem,1fr)]'

interface ComposeWizardProps {
  student: StudentSummary
  grades: Curriculum['grades']
  suggestions: Readonly<Record<GeneratedExamKind, Suggestion>>
  gapSkillIds: ReadonlySet<string>
  initialSkillIds: readonly string[]
}

function ComposeWizard({
  student,
  grades,
  suggestions,
  gapSkillIds,
  initialSkillIds,
}: ComposeWizardProps) {
  const [draft, setDraft] = useState(() => createDraft(student.grade, initialSkillIds))
  const [openStep, setOpenStep] = useState<StepId>(initialSkillIds.length > 0 ? 'content' : 'kind')
  /** Chỉ nhắc thiếu sau khi đã bấm "Soạn đề". */
  const [showIssues, setShowIssues] = useState(false)
  const headers = useRef<Partial<Record<StepId, HTMLButtonElement | null>>>({})
  const files = useUploads()
  const generation = useGenerateExam()

  useBlocker({
    shouldBlockFn: () => generation.isRunning() && !window.confirm(LEAVE_WARNING),
    enableBeforeUnload: () => generation.isRunning(),
  })

  const recommended = suggestions.practice.recommendedKind
  const kind = draft.kind ?? recommended
  const suggestion = suggestions[kind]
  const mix = draft.mix ?? suggestion.mix
  const topics = topicsOfGrade(grades, draft.grade)
  const content = describeContent(draft, topics)
  const issues = draftIssues(draft, topics, mix)

  const change = (patch: Partial<ExamDraft>) => setDraft((current) => ({ ...current, ...patch }))

  const goTo = (step: StepId) => {
    setOpenStep(step)
    // Bước cũ gập lại làm trang dồn lên; đưa bước mới vào tầm nhìn sau khi vẽ xong.
    requestAnimationFrame(() => {
      const header = headers.current[step]
      header?.focus({ preventScroll: true })
      header?.scrollIntoView({ block: 'nearest' })
    })
  }

  const compose = () => {
    const [firstIssue] = issues
    if (firstIssue) {
      setShowIssues(true)
      goTo(firstIssue.step)
      return
    }
    generation.start(
      toRequest(draft, { studentId: student.id, kind, mix, topics, fileIds: files.fileIds }),
    )
  }

  if (generation.isActive) {
    return (
      <GeneratingScreen
        studentName={student.name}
        progress={generation.progress}
        error={generation.error}
        result={generation.result}
        onRetry={generation.retry}
        onLeave={() => {
          if (generation.isRunning()) toast.info('Đã dừng, đề chưa được lưu')
          generation.leave()
        }}
      />
    )
  }

  const panels: Readonly<Record<StepId, { summary: string; body: ReactNode }>> = {
    kind: {
      summary: EXAM_KIND_LABELS[kind],
      body: (
        <KindStep
          value={kind}
          recommended={recommended}
          // Mỗi loại đề có cơ cấu gợi ý riêng nên bỏ số câu đã sửa tay.
          onChange={(next) => change({ kind: next, mix: null })}
        />
      ),
    },
    content: {
      summary: content.length > 0 ? `Lớp ${draft.grade}: ${content.join('; ')}` : 'Chưa chọn',
      body: (
        <ContentStep
          // Mỗi lớp có danh sách chủ đề mở/gập riêng.
          key={draft.grade}
          draft={draft}
          topics={topics}
          gapSkillIds={gapSkillIds}
          onChange={change}
        />
      ),
    },
    mix: {
      summary: describeMix(mix),
      body: <MixStep mix={mix} onChange={(next) => change({ mix: next })} />,
    },
    options: {
      summary: describeOptions(draft, files.fileIds.length),
      body: <OptionsStep draft={draft} files={files} onChange={change} />,
    },
  }

  return (
    <div className={COLUMNS}>
      <Sheet title="Yêu cầu soạn đề">
        <ol className="divide-y divide-rule">
          {STEPS.map((step, index) => {
            const next = STEPS[index + 1]
            return (
              <WizardStep
                key={step}
                number={index + 1}
                title={STEP_TITLES[step]}
                summary={panels[step].summary}
                isOpen={openStep === step}
                error={
                  showIssues ? issues.find((issue) => issue.step === step)?.message : undefined
                }
                headerRef={(element) => {
                  headers.current[step] = element
                }}
                onOpen={() => goTo(step)}
              >
                {panels[step].body}
                {next && (
                  <Button variant="ink" className="mt-5" onClick={() => goTo(next)}>
                    Tiếp tục: {STEP_TITLES[next].toLowerCase()}
                  </Button>
                )}
              </WizardStep>
            )
          })}
        </ol>
      </Sheet>
      <div className="lg:sticky lg:top-22">
        <ExamPreview
          student={student}
          kind={kind}
          content={content}
          mix={mix}
          suggestion={suggestion}
          isCustomMix={draft.mix !== null}
          isUploading={files.isUploading}
          onUseSuggestion={() => change({ mix: null })}
          onCompose={compose}
        />
      </div>
    </div>
  )
}

function ComposeSkeleton() {
  return (
    <div className={COLUMNS}>
      <span role="status" className="sr-only">
        Đang tải trang soạn đề
      </span>
      <Skeleton className="h-96" />
      <Skeleton className="h-96" />
    </div>
  )
}

interface ComposePageProps {
  studentId: string
  /** Giá trị `?skills=`: các mã kỹ năng cách nhau bằng dấu phẩy. */
  skills: string | undefined
}

/** Tab Soạn đề (F03, F04, F13): tải dữ liệu nền rồi mở trình soạn. */
export function ComposePage({ studentId, skills }: ComposePageProps) {
  const student = useQuery(studentQuery(studentId))
  const curriculum = useQuery(curriculumQuery)
  const practice = useQuery(suggestionQuery(studentId, 'practice'))
  const diagnostic = useQuery(suggestionQuery(studentId, 'diagnostic'))
  // Chỉ để đánh dấu kỹ năng đang hổng; tải lỗi thì vẫn soạn được.
  const skillMap = useQuery(skillMapQuery(studentId))

  if (!student.data || !curriculum.data || !practice.data || !diagnostic.data) {
    const queries = [student, curriculum, practice, diagnostic]
    const failed = queries.filter((query) => query.isError)
    const [firstFailed] = failed
    if (!firstFailed) return <ComposeSkeleton />
    return (
      <ErrorState
        error={firstFailed.error}
        title="Chưa mở được trang soạn đề"
        onRetry={() => {
          for (const query of failed) void query.refetch()
        }}
        retrying={failed.some((query) => query.isFetching)}
      />
    )
  }
  return (
    <ComposeWizard
      key={skills ?? ''}
      student={student.data}
      grades={curriculum.data}
      suggestions={{ practice: practice.data, diagnostic: diagnostic.data }}
      gapSkillIds={new Set(skillMap.data ? rankGaps(skillMap.data).map((gap) => gap.skillId) : [])}
      initialSkillIds={parseSkillsParam(skills)}
    />
  )
}
