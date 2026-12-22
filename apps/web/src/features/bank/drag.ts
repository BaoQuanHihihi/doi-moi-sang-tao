/** Kéo câu từ danh sách sang đề (F11): loại phần tử và chỗ sẽ chèn. */
import type { DragDropManager, Draggable, Droppable } from '@dnd-kit/dom'

export const BANK_TYPE = 'bank'
export const PICKED_TYPE = 'picked'
export const PAPER_ID = 'de-tu-ghep'

/** Tách khỏi mã của cùng câu đó khi đã nằm trong đề. */
export const bankDragId = (id: string) => `ngan-hang:${id}`

type Operation = Pick<DragDropManager['dragOperation'], 'source' | 'target' | 'position'>

export const isFromBank = (source: Draggable | null | undefined): boolean =>
  source?.type === BANK_TYPE

/** Câu đang kéo sẽ nằm trước câu thứ mấy; `null` khi chưa ở trên tờ đề. */
export function dropIndexOf(
  { source, target, position }: Operation,
  ids: readonly string[],
): number | null {
  if (!isFromBank(source) || !target) return null
  const index = ids.indexOf(String(target.id))
  if (index < 0) return target.id === PAPER_ID ? ids.length : null
  const isLowerHalf = position.current.y > centerOf(target).y
  return isLowerHalf ? index + 1 : index
}

function centerOf(target: Droppable): { x: number; y: number } {
  return target.shape?.center ?? { x: 0, y: 0 }
}

/**
 * Kéo bằng bàn phím: một lần bấm mũi tên phải đưa câu từ danh sách sang cuối tờ đề, khỏi phải nhích
 * từng chút qua cả cột. Trả `true` nếu đã xử lý.
 */
export function jumpToPaper(
  event: { by?: { x: number; y: number } | undefined; nativeEvent?: Event | undefined },
  manager: DragDropManager,
): boolean {
  const { source, target } = manager.dragOperation
  if (!(event.nativeEvent instanceof KeyboardEvent) || !isFromBank(source) || target) return false
  if (!event.by || event.by.x <= 0) return false
  const paper = manager.registry.droppables.get(PAPER_ID)?.element?.getBoundingClientRect()
  if (!paper) return false
  const bottom = Math.min(paper.bottom, window.innerHeight)
  const to = { x: paper.left + paper.width / 2, y: bottom - EDGE_GAP }
  void manager.actions.move({ to, propagate: false })
  return true
}

const EDGE_GAP = 24
