import type { Analysis } from '@dvs/shared'
import { Link } from '@tanstack/react-router'
import { PencilLine } from 'lucide-react'
import { MathText } from '@/components/math/MathText'
import { Sheet } from '@/components/Sheet'
import { Button } from '@/components/ui/button'

interface NextStepsProps {
  studentId: string
  analysis: Analysis | null
  /** Kỹ năng mở sẵn khi soạn đề kế tiếp. */
  skills: string | undefined
}

/** Lỗi lặp lại và đề kế tiếp (F08). */
export function NextSteps({ studentId, analysis, skills }: NextStepsProps) {
  const patterns = analysis?.patterns ?? []
  return (
    <Sheet title="Đề kế tiếp nên nhắm vào đâu">
      <div className="grid gap-x-10 gap-y-5 p-5 md:grid-cols-2">
        {analysis && (
          <div>
            <h3 className="text-sm font-semibold">Lỗi lặp lại</h3>
            {patterns.length > 0 ? (
              <ul className="mt-1 divide-y divide-rule border-y border-rule">
                {patterns.map((pattern) => (
                  <li key={pattern} className="py-2.5 font-medium text-pretty">
                    <MathText>{pattern}</MathText>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-ink-soft">Chưa thấy lỗi nào lặp lại trong đề này.</p>
            )}
          </div>
        )}
        <div>
          {analysis && (
            <>
              <h3 className="text-sm font-semibold">Gợi ý</h3>
              <p className="mt-1 mb-4 text-pretty">
                <MathText>{analysis.nextSuggestion}</MathText>
              </p>
            </>
          )}
          <Button asChild>
            <Link
              to="/hoc-sinh/$id/soan-de"
              params={{ id: studentId }}
              search={skills ? { skills } : {}}
            >
              <PencilLine aria-hidden />
              Soạn đề tiếp theo
            </Link>
          </Button>
          {skills && (
            <p className="mt-2 text-sm text-ink-soft">
              Kỹ năng của các câu chưa đúng sẽ được chọn sẵn.
            </p>
          )}
        </div>
      </div>
    </Sheet>
  )
}
