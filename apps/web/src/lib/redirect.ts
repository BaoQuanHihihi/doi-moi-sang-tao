/** Nơi quay lại sau khi đăng nhập: chỉ nhận đường dẫn trong ứng dụng, để liên kết lạ không dẫn ra trang khác. */
export function safeRedirect(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.startsWith('/')) return undefined
  const base = 'http://noi-bo.invalid'
  const url = URL.canParse(value, base) ? new URL(value, base) : null
  // "/..//evil.com" vẫn cùng gốc nhưng rút gọn thành "//evil.com".
  const isInternal = url?.origin === base && !url.pathname.startsWith('//')
  return isInternal ? url.pathname + url.search + url.hash : undefined
}
