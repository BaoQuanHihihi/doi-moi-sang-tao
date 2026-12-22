/** Minh họa trạng thái rỗng/lỗi: nét bút mực trên giấy ô li, điểm một mảng dạ quang. */
import type { ReactNode } from 'react'

export type IllustrationName = 'notebook' | 'sheet' | 'done' | 'ruler' | 'torn'

const CELL = 8
const WIDTH = 176
const HEIGHT = 128

/** Đường kẻ ô li, đậm hơn ở mỗi ô lớn (4 ô nhỏ). */
function Grid() {
  const lines = (length: number) => Array.from({ length: length / CELL + 1 }, (_, i) => i)
  const stroke = (index: number) => (index % 4 === 0 ? 'var(--grid-major)' : 'var(--grid-minor)')
  return (
    <g strokeWidth="1">
      {lines(WIDTH).map((i) => (
        <path key={`v${i}`} d={`M${i * CELL} 0V${HEIGHT}`} stroke={stroke(i)} />
      ))}
      {lines(HEIGHT).map((i) => (
        <path key={`h${i}`} d={`M0 ${i * CELL}H${WIDTH}`} stroke={stroke(i)} />
      ))}
    </g>
  )
}

const DRAWINGS: Readonly<Record<IllustrationName, ReactNode>> = {
  notebook: (
    <>
      <path d="M57 17h62a5 5 0 0 1 5 5v84a5 5 0 0 1-5 5H57z" fill="var(--sheet)" />
      <path d="M57 17h62a5 5 0 0 1 5 5v84a5 5 0 0 1-5 5H57zM66 17v94" />
      <path d="M76 34h38v28H76z" fill="var(--sheet)" />
      <path d="M82 50c9-3 18-1 26-2l-.5 6c-8 1-17 0-25 2z" fill="var(--marker)" stroke="none" />
      <path d="M82 43h26M82 53h17" />
    </>
  ),
  sheet: (
    <>
      <path d="M54 14h52l16 16v84H54z" fill="var(--sheet)" />
      <path d="M54 14h52l16 16v84H54zM106 14v16h16M64 44h30M64 58h46M64 72h38M64 86h46" />
      <path d="m104 98 28-34 8 7-28 34-10 3z" fill="var(--highlight)" />
      <path d="m104 98 28-34 8 7-28 34-10 3zM127 70l8 7" />
    </>
  ),
  done: (
    <>
      <path d="M50 16h76v96H50z" fill="var(--sheet)" />
      <path d="M50 16h76v96H50zM60 32h34M60 46h48M60 60h40" />
      <path d="M60 86c18-6 38-2 58-5l-1 13c-18 2-38 0-56 4z" fill="var(--marker)" stroke="none" />
      <path d="m72 82 13 15 32-41" stroke="var(--filled)" strokeWidth="5" />
    </>
  ),
  ruler: (
    <>
      <path d="M44 104 44 30l74 74z" fill="var(--sheet)" />
      <path d="M44 104V30l74 74zM56 92V59l33 33zM44 44h6M44 58h4M44 72h6M44 86h4" />
      <path d="m98 60 34-40 9 8-34 40-12 5z" fill="var(--marker)" />
      <path d="m98 60 34-40 9 8-34 40-12 5zM127 26l9 8" />
    </>
  ),
  torn: (
    <>
      <path d="M52 16h72v52l-12-7-12 9-13-8-11 8-12-7-12 6z" fill="var(--sheet)" />
      <path d="M52 16h72v52l-12-7-12 9-13-8-11 8-12-7-12 6zM63 32h40M63 46h26" />
      <path d="m52 86 12-6 12 7 11-8 13 8 12-9 12 7v27H52z" fill="var(--sheet)" />
      <path d="m52 86 12-6 12 7 11-8 13 8 12-9 12 7v27H52zM63 100h36" />
    </>
  ),
}

export function Illustration({ name }: { name: IllustrationName }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-32 w-44 text-ink"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <Grid />
      {DRAWINGS[name]}
    </svg>
  )
}
