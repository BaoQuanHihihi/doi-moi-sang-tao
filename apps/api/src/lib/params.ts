import { IdSchema } from '@dvs/shared'
import { z } from 'zod'

export const IdParamSchema = z.object({ id: IdSchema })
