import type { BatchItem } from 'drizzle-orm/batch'
import type { Db } from './client'

export type Statement = BatchItem<'sqlite'>

/**
 * Chạy nhiều lệnh ghi trong một transaction. Dùng thay cho `db.transaction`: libSQL cục bộ chạy cả
 * batch liền một mạch, còn `db.transaction` nhường event loop giữa các lệnh nên yêu cầu khác ghi
 * đúng lúc đó sẽ lỗi SQLITE_BUSY.
 */
export async function runBatch(db: Db, statements: readonly Statement[]): Promise<void> {
  const [first, ...rest] = statements
  if (first) await db.batch([first, ...rest])
}
