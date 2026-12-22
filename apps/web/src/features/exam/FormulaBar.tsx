import { useState } from 'react'
import { COMMON_FORMULAS, type FormulaButton, MORE_FORMULAS } from './formulas'

const buttonClass =
  'grid h-11 min-w-[3.1rem] shrink-0 place-items-center rounded-sm px-2 text-sm font-medium hover:bg-sheet sm:h-9 sm:min-w-9 pointer-coarse:h-11 pointer-coarse:min-w-11'

function InsertButton({
  formula,
  onInsert,
}: {
  formula: FormulaButton
  onInsert: (tex: string) => void
}) {
  return (
    <button
      type="button"
      // Tên đọc được gồm cả ký hiệu trên nút, để người điều khiển bằng giọng nói gọi đúng.
      aria-label={`${formula.label} chèn ${formula.name}`}
      title={formula.name}
      className={buttonClass}
      // Giữ con trỏ trong ô đang gõ khi bấm nút bằng chuột hoặc ngón tay.
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onInsert(formula.tex)}
    >
      {formula.label}
    </button>
  )
}

/** Thanh chèn nhanh công thức vào ô đang gõ. Điện thoại vuốt ngang để thấy hết. */
export function FormulaBar({ onInsert }: { onInsert: (tex: string) => void }) {
  const [showMore, setShowMore] = useState(false)
  const formulas = showMore ? [...COMMON_FORMULAS, ...MORE_FORMULAS] : COMMON_FORMULAS
  return (
    <div
      role="toolbar"
      aria-label="Chèn công thức"
      className="sticky top-0 z-10 -mx-5 flex gap-0.5 overflow-x-auto border-b border-rule bg-paper-deep px-4 py-1.5 sm:flex-wrap"
    >
      {formulas.map((formula) => (
        <InsertButton key={formula.name} formula={formula} onInsert={onInsert} />
      ))}
      <button
        type="button"
        aria-expanded={showMore}
        className={`${buttonClass} whitespace-nowrap text-ink-soft underline underline-offset-4`}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setShowMore(!showMore)}
      >
        {showMore ? 'Thu gọn' : 'Thêm'}
      </button>
    </div>
  )
}
