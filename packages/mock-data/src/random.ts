/**
 * Ngẫu nhiên có hạt giống (seed) để mock trả kết quả ổn định: cùng học sinh, cùng ngày,
 * cùng yêu cầu thì ra cùng một đề. Không dùng cho mục đích bảo mật.
 */

const UINT32 = 0x1_0000_0000

/** Băm chuỗi thành số nguyên không âm 32 bit (FNV-1a), đủ để làm hạt giống. */
export function hashString(text: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** Hàm sinh số ngẫu nhiên trong [0, 1). */
export type Rng = () => number

/** Bộ sinh mulberry32: nhanh, đủ đều cho việc trộn câu hỏi. */
export function createRng(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / UINT32
  }
}

/** Trộn Fisher–Yates, trả mảng mới (không đổi mảng đầu vào). */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(rng() * (index + 1))
    const current = result[index] as T
    result[index] = result[other] as T
    result[other] = current
  }
  return result
}

/** Chọn một phần tử theo trọng số (> 0); `undefined` nếu mảng rỗng. */
export function pickWeighted<T>(
  items: readonly T[],
  weightOf: (item: T) => number,
  rng: Rng,
): T | undefined {
  const total = items.reduce((sum, item) => sum + Math.max(0, weightOf(item)), 0)
  if (items.length === 0) return undefined
  if (total <= 0) return items[0]
  let threshold = rng() * total
  for (const item of items) {
    threshold -= Math.max(0, weightOf(item))
    if (threshold < 0) return item
  }
  return items[items.length - 1]
}

const VN_OFFSET_MS = 7 * 60 * 60 * 1000

/** Ngày theo giờ Việt Nam dạng `YYYY-MM-DD`, dùng ghép vào hạt giống "theo ngày". */
export function vietnamDayKey(timestamp: number): string {
  return new Date(timestamp + VN_OFFSET_MS).toISOString().slice(0, 10)
}
