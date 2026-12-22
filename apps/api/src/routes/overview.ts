/** Trang tổng quan (F15) và lượt dùng AI trong giờ qua (R7). */
import { Hono } from 'hono'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import { getDashboard } from '../services/dashboard'
import type { RouteDeps } from './deps'

export function dashboardRoutes({ db, auth }: RouteDeps) {
  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(auth))
    .get('/', async (c) => c.json(await getDashboard(db, c.get('user').id), 200))
}

export function usageRoutes({ aiCalls, auth }: RouteDeps) {
  return new Hono<{ Variables: AuthVariables }>()
    .use(requireAuth(auth))
    .get('/', async (c) => c.json(await aiCalls.usage(c.get('user').id), 200))
}
