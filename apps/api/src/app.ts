import { Hono } from 'hono'

/** Ứng dụng Hono; mọi route nằm dưới tiền tố /api. */
export const app = new Hono().basePath('/api')

app.get('/health', (c) => c.json({ ok: true }))
