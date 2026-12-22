import { publicReportPreview } from '@dvs/core'
import type { PublicReport } from '@dvs/shared'
import { MathText } from '@/components/math/MathText'
import { formatFullDate } from '@/lib/format'
import { useOpenGraph } from '@/lib/openGraph'
import { periodText } from './describe'
import { FilledField, HandwrittenNote } from './Handwriting'
import { ScorePanel } from './ScorePanel'
import { SkillsSection } from './SkillsSection'
import { Slip } from './Slip'

/**
 * Trang phụ huynh (F10, R6): phiếu liên lạc in sẵn. Mực đen là phần in, bút xanh là phần gia sư điền,
 * bút đỏ là điểm. Chỉ hiện các trường có trong `PublicReport`.
 */
export function PublicReportPage({ report }: { report: PublicReport }) {
  useOpenGraph(publicReportPreview(report))
  return (
    <Slip footnote="Liên kết này gửi riêng cho gia đình, anh chị đừng đăng công khai nhé.">
      <header>
        <h1 className="text-center text-3xl font-bold sm:text-4xl">
          <span className="highlight-stroke">Phiếu liên lạc</span>
        </h1>
        <p className="mt-1.5 text-center">Môn Toán</p>
        <dl className="mt-6 grid grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] gap-x-4 gap-y-2.5 sm:gap-x-6">
          <FilledField label="Học sinh:">{report.displayName}</FilledField>
          <FilledField label="Lớp:">{report.grade}</FilledField>
          <FilledField label="Thời gian:" className="col-span-2">
            {periodText(report)}
          </FilledField>
        </dl>
      </header>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-9">
        <ScorePanel report={report} />
        <section aria-labelledby="loi-nhan">
          <h2 id="loi-nhan" className="mb-3 text-xl font-bold">
            Lời nhắn của gia sư
          </h2>
          <HandwrittenNote>{report.message}</HandwrittenNote>
        </section>
        <SkillsSection report={report} />
        {report.plan && (
          <section aria-labelledby="ke-hoach">
            <h2 id="ke-hoach" className="mb-3 text-xl font-bold">
              Kế hoạch tuần tới
            </h2>
            <HandwrittenNote>
              <MathText>{report.plan}</MathText>
            </HandwrittenNote>
          </section>
        )}
        <div className="ml-auto text-center">
          <p className="text-sm">Ngày {formatFullDate(report.createdAt)}</p>
          <p className="mt-1 font-remark text-lg text-pen-blue">Gia sư của {report.displayName}</p>
        </div>
      </div>
    </Slip>
  )
}
