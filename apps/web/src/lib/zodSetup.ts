import { z } from 'zod'

z.config({
  // Bản production cấm `eval` (CSP), nên tắt phần Zod tự sinh mã; nếu không nó thử một lần và bị chặn.
  jitless: true,
  // Lỗi không có lời nhắn riêng (ví dụ ô bị chèn công thức quá dài) vẫn hiện bằng tiếng Việt.
  ...z.locales.vi(),
})
