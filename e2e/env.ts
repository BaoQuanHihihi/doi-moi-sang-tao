/** Địa chỉ máy chủ riêng của bộ E2E; đổi bằng E2E_PORT nếu cổng đang bận. */
export const PORT = Number(process.env.E2E_PORT ?? 8790)
export const BASE_URL = `http://localhost:${PORT}`
