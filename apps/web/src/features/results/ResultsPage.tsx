import type { ExamDetail } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { RotateCcw } from 'lucide-react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/button'
import { ExamGate } from '../exam/ExamGate'
import { ExamHeader } from '../exam/ExamHeader'
import { RegradeNotice } from '../exam/RegradeNotice'
import { NextSteps } from './NextSteps'
import { ReviewList } from './ReviewList'
import { nextSkillsParam, reviewOf } from './review'
import { ScoreSheet } from './ScoreSheet'
import { useAnalyze } from './useAnalyze'

function Results({ detail }: { detail: ExamDetail }) {
  const { exam, student, grading, analysis } = detail
  const analyze = useAnalyze(exam.id)
  const review = reviewOf(detail)
  const params = { id: exam.id }
  if (!grading || !review) {
    return (
      <>
        <ExamHeader detail={detail} />
        <EmptyState
          title="Đề này chưa chấm"
          description="Chấm xong, điểm, câu sai và gợi ý cho đề kế tiếp sẽ hiện ở đây."
          action={
            <Button asChild>
              <Link to="/de/$id/cham" params={params}>
                Chấm bài
              </Link>
            </Button>
          }
        />
      </>
    )
  }
  return (
    <>
      <ExamHeader
        detail={detail}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/de/$id" params={params}>
                Xem đề
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/de/$id/cham" params={params}>
                Sửa kết quả chấm
              </Link>
            </Button>
            <Button variant="outline" pending={analyze.isPending} onClick={() => analyze.mutate()}>
              {!analyze.isPending && <RotateCcw aria-hidden />}
              Phân tích lại
            </Button>
          </>
        }
      />
      <RegradeNotice detail={detail} />
      <div className="grid gap-6">
        <ScoreSheet
          review={review}
          grading={grading}
          analysis={analysis}
          isAnalyzing={analyze.isPending}
        />
        <NextSteps studentId={student.id} analysis={analysis} skills={nextSkillsParam(review)} />
        <ReviewList
          title="Câu cần xem lại"
          items={review.missed}
          {...(analysis ? { hint: 'Chữ đỏ là nhận xét của AI' } : {})}
        />
        <ReviewList title="Câu làm đúng" items={review.passed} />
      </div>
    </>
  )
}

/** Kết quả và phân tích của một đề (F08). */
export function ResultsPage({ examId }: { examId: string }) {
  return <ExamGate examId={examId}>{(detail) => <Results detail={detail} />}</ExamGate>
}
