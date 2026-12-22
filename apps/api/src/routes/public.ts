/** Các route công khai, không cần đăng nhập: sức khỏe hệ thống và mục lục chương trình. */
import { getCurriculum } from '@dvs/curriculum'
import { Hono } from 'hono'
import { compress } from 'hono/compress'
import { etag } from 'hono/etag'
import { describeAi, type Env } from '../env'

/** Mục lục đổi rất hiếm (chỉ khi phát hành bản mới) nên cho trình duyệt giữ 1 giờ. */
const CURRICULUM_CACHE_SECONDS = 3600

export function healthRoutes(env: Env) {
  return new Hono().get('/', (c) => c.json({ ok: true as const, ai: describeAi(env) }, 200))
}

export function curriculumRoutes() {
  // Nén riêng route này (mục lục lớn); không nén cả API vì sẽ giữ sự kiện SSE lại trong bộ đệm.
  return new Hono().use(compress(), etag()).get('/', (c) => {
    c.header('Cache-Control', `public, max-age=${CURRICULUM_CACHE_SECONDS}`)
    return c.json(getCurriculum(), 200)
  })
}
