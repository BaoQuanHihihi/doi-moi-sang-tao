import type { AppDeps } from '../runtime'
import type { AiCalls } from '../services/aiCalls'

/** Phụ thuộc truyền cho các route nghiệp vụ. */
export interface RouteDeps extends AppDeps {
  aiCalls: AiCalls
}
