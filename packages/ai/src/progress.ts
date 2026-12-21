/**
 * Đếm số phần tử đã hoàn chỉnh trong mảng `key` ở cấp gốc của một chuỗi JSON đang stream
 * (ví dụ `{"title":…,"questions":[{…},{…`), để báo tiến độ "Đã xong 3/8 câu" (F03).
 * Không dựng lại JSON, chỉ theo dõi ngoặc và chuỗi nên chạy được trên từng mảnh nhỏ.
 */
export interface ArrayItemCounter {
  /** Nạp thêm một mảnh văn bản; trả về số phần tử đã đóng ngoặc tới lúc này. */
  push(chunk: string): number
  readonly count: number
}

export function createArrayItemCounter(key: string): ArrayItemCounter {
  let depth = 0
  let inString = false
  let escaped = false
  let buffer = ''
  let lastString: string | undefined
  let currentKey: string | undefined
  let arrayDepth = -1
  let count = 0

  const step = (char: string) => {
    if (inString) {
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') {
        inString = false
        lastString = buffer
      } else if (depth === 1) buffer += char
      return
    }
    switch (char) {
      case '"':
        inString = true
        buffer = ''
        return
      case ':':
        if (depth === 1) currentKey = lastString
        return
      case '{':
      case '[':
        if (char === '[' && depth === 1 && currentKey === key) arrayDepth = depth + 1
        depth += 1
        return
      case '}':
      case ']':
        depth -= 1
        if (char === '}' && arrayDepth > 0 && depth === arrayDepth) count += 1
        if (char === ']' && depth === arrayDepth - 1) arrayDepth = -1
        return
      default:
        return
    }
  }

  return {
    push(chunk: string) {
      for (const char of chunk) step(char)
      return count
    },
    get count() {
      return count
    },
  }
}
