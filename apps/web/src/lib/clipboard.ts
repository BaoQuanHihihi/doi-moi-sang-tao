/**
 * Chép chữ vào bộ nhớ tạm. Trả `false` khi trình duyệt không cho: trang mở bằng http qua mạng nội bộ
 * (không có `navigator.clipboard`) hoặc người dùng đã chặn quyền.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
