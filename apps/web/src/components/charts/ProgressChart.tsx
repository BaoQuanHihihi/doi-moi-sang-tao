import { FIT_LABELS, type ProgressPoint } from '@dvs/shared'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatPercent, formatShortDate } from '@/lib/format'

const AXIS_TEXT = { fill: 'var(--ink-soft)', fontSize: 13 }
const Y_AXIS_WIDTH = 46
const MARGIN = { top: 22, right: 20, bottom: 8, left: 12 }
const SYNC_ID = 'tien-do'
const BAR_MAX_WIDTH = 24
/** Khoảng dời dọc của số ghi cạnh điểm cuối, tính từ tâm điểm tới chân chữ. */
const LABEL_ABOVE = -11
const LABEL_BELOW = 22
/** Thấp hơn mức này thì không còn chỗ ghi số bên dưới điểm. */
const MIN_ACCURACY_FOR_LABEL_BELOW = 0.2

interface ChartRow extends ProgressPoint {
  date: string
  /** Đã lấp và Vững cộng lại. */
  secured: number
}

const toRow = (point: ProgressPoint): ChartRow => ({
  ...point,
  date: formatShortDate(point.gradedAt),
  secured: point.filled + point.solid,
})

/** Recharts truyền `payload` không có kiểu; mỗi phần tử giữ nguyên dòng dữ liệu của biểu đồ. */
interface TooltipBoxProps {
  active?: boolean
  payload?: readonly { payload?: ChartRow }[]
}

function TooltipBox({ active, payload }: TooltipBoxProps) {
  const row = payload?.[0]?.payload
  if (!active || !row) return null
  return (
    <div className="max-w-64 rounded-lg border border-rule bg-sheet px-3 py-2.5 text-sm shadow-pop">
      <p className="font-bold tabular-nums">
        Đúng {row.correct}/{row.total} câu ({formatPercent(row.accuracy)})
      </p>
      <p className="font-medium">{row.secured} kỹ năng đã lấp hoặc vững</p>
      <p className="mt-1 text-ink-soft">
        {row.title}, {row.date}. {FIT_LABELS[row.fit]}.
      </p>
    </div>
  )
}

function ChartTitle({ children }: { children: string }) {
  return <h3 className="px-5 text-sm font-semibold">{children}</h3>
}

/** Bảng số cho trình đọc màn hình; người xem thường có tab Lịch sử đề. */
function DataTable({ rows }: { rows: readonly ChartRow[] }) {
  return (
    <table>
      <caption>Tiến độ qua từng đề đã chấm</caption>
      <thead>
        <tr>
          <th scope="col">Ngày chấm</th>
          <th scope="col">Đề</th>
          <th scope="col">Tỉ lệ đúng</th>
          <th scope="col">Kỹ năng đã lấp hoặc vững</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.examId}>
            <td>{row.date}</td>
            <td>{row.title}</td>
            <td>{formatPercent(row.accuracy)}</td>
            <td>{row.secured}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * Hai biểu đồ chồng nhau, chung trục ngang (từng đề đã chấm): tỉ lệ đúng và số kỹ năng đã chắc.
 * Không gộp hai trục tung vào một hình vì khác đơn vị.
 */
export function ProgressChart({ points }: { points: readonly ProgressPoint[] }) {
  const rows = points.map(toRow)
  const lastIndex = rows.length - 1
  const last = rows.at(-1)
  const previous = rows.at(-2)
  // Đường đang đi xuống thì ghi số bên dưới, kẻo số đè lên chính đường đó.
  const isLabelBelow =
    last !== undefined &&
    previous !== undefined &&
    previous.accuracy > last.accuracy &&
    last.accuracy >= MIN_ACCURACY_FOR_LABEL_BELOW
  const mostSecured = Math.max(1, ...rows.map((row) => row.secured))
  return (
    <div className="py-4">
      {/* Bọc ngoài: `sr-only` đặt thẳng lên bảng không thu được bề rộng, làm trang tràn ngang. */}
      <div className="sr-only">
        <DataTable rows={rows} />
      </div>
      <div aria-hidden>
        <ChartTitle>Tỉ lệ đúng từng đề</ChartTitle>
        <ResponsiveContainer width="100%" height={188}>
          <LineChart data={rows} margin={MARGIN} syncId={SYNC_ID} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--rule)" />
            <XAxis dataKey="examId" hide padding={{ left: 28, right: 28 }} />
            <YAxis
              width={Y_AXIS_WIDTH}
              domain={[0, 1]}
              ticks={[0, 0.5, 1]}
              interval={0}
              tickFormatter={formatPercent}
              tick={AXIS_TEXT}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<TooltipBox />}
              cursor={{ stroke: 'var(--rule-strong)', strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              dataKey="accuracy"
              type="linear"
              stroke="var(--pen-blue)"
              strokeWidth={2}
              dot={{ r: 4.5, fill: 'var(--pen-blue)', stroke: 'var(--sheet)', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: 'var(--pen-blue)', stroke: 'var(--sheet)', strokeWidth: 2 }}
              isAnimationActive={false}
            >
              {/* Chỉ ghi số ở đề gần nhất; các đề khác xem trên trục hoặc khi rê chuột. */}
              <LabelList
                dataKey="accuracy"
                position="top"
                offset={10}
                content={({ x, y, index, value }) =>
                  index === lastIndex ? (
                    <text
                      x={Number(x)}
                      y={Number(y) + (isLabelBelow ? LABEL_BELOW : LABEL_ABOVE)}
                      textAnchor="middle"
                      fill="var(--ink)"
                      fontSize={14}
                      fontWeight={700}
                      stroke="var(--sheet)"
                      strokeWidth={5}
                      paintOrder="stroke"
                    >
                      {formatPercent(Number(value))}
                    </text>
                  ) : null
                }
              />
            </Line>
          </LineChart>
        </ResponsiveContainer>
        <div className="mt-4">
          <ChartTitle>Kỹ năng đã lấp hoặc vững, cộng dồn</ChartTitle>
          <ResponsiveContainer width="100%" height={148}>
            <BarChart data={rows} margin={MARGIN} syncId={SYNC_ID} accessibilityLayer={false}>
              <CartesianGrid vertical={false} stroke="var(--rule)" />
              <XAxis
                dataKey="examId"
                tickFormatter={(_, index) => rows[index]?.date ?? ''}
                tick={AXIS_TEXT}
                axisLine={{ stroke: 'var(--rule-strong)' }}
                tickLine={false}
                padding={{ left: 28, right: 28 }}
                scale="point"
              />
              <YAxis
                width={Y_AXIS_WIDTH}
                domain={[0, mostSecured]}
                allowDecimals={false}
                tickCount={3}
                tick={AXIS_TEXT}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<TooltipBox />}
                cursor={{ fill: 'var(--paper-deep)' }}
                isAnimationActive={false}
              />
              <Bar
                dataKey="secured"
                fill="var(--filled)"
                maxBarSize={BAR_MAX_WIDTH}
                barSize={BAR_MAX_WIDTH}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              >
                <LabelList dataKey="secured" position="top" fill="var(--ink)" fontSize={14} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
