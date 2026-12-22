/** Cấu hình kéo thả dùng chung: bàn phím và lời đọc tiếng Việt cho trình đọc màn hình. */
import {
  Accessibility,
  type DragDropManagerInput,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  KeyboardSensor,
} from '@dnd-kit/dom'
import { isSortable } from '@dnd-kit/dom/sortable'

/** Dữ liệu gắn vào phần tử kéo được hoặc chỗ thả, để đọc thành lời. */
export interface DragLabel {
  label: string
}

/** Mỗi lần bấm mũi tên lên, xuống đi chừng nửa câu. Danh sách sắp xếp được tự nhảy theo từng câu. */
const KEYBOARD_STEP = { x: 32, y: 48 }

const INSTRUCTIONS =
  'Nhấn phím cách để nhấc câu lên, dùng các phím mũi tên để di chuyển, nhấn phím cách lần nữa để thả. Nhấn Esc để hủy.'

interface Entity {
  data: Record<string, unknown>
}

const labelOf = (entity: Entity | null | undefined, fallback: string): string =>
  typeof entity?.data.label === 'string' ? entity.data.label : fallback

type PlaceSource = NonNullable<DragEndEvent['operation']['source']>

/** "vị trí 3" khi đang sắp xếp, hoặc tên chỗ thả. */
function placeOf(source: PlaceSource, target: Entity | null | undefined): string | undefined {
  if (isSortable(source)) return `vị trí ${source.index + 1}`
  return target ? labelOf(target, 'chỗ thả') : undefined
}

const accessibility = Accessibility.configure({
  screenReaderInstructions: { draggable: INSTRUCTIONS },
  announcements: {
    dragstart: ({ operation: { source } }: DragStartEvent) =>
      source ? `Đã nhấc ${labelOf(source, 'câu hỏi')}.` : undefined,
    dragover: ({ operation: { source, target } }: DragOverEvent) => {
      if (!source) return undefined
      const place = placeOf(source, target)
      return place ? `Đang ở ${place}.` : 'Chưa tới chỗ thả được.'
    },
    dragend: ({ operation: { source, target }, canceled }: DragEndEvent) => {
      if (!source) return undefined
      const label = labelOf(source, 'câu hỏi')
      const place = canceled ? undefined : placeOf(source, target)
      return place ? `Đã thả ${label} vào ${place}.` : `Đã hủy, ${label} về chỗ cũ.`
    },
  },
})
const keyboard = KeyboardSensor.configure({ offset: KEYBOARD_STEP })

/** Truyền vào `DragDropProvider`. */
export const dragDropOptions: Pick<DragDropManagerInput, 'plugins' | 'sensors'> = {
  plugins: (defaults) => [...defaults.filter((plugin) => plugin !== Accessibility), accessibility],
  sensors: (defaults) => [...defaults.filter((sensor) => sensor !== KeyboardSensor), keyboard],
}
