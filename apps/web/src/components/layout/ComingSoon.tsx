import { EmptyState } from '@/components/feedback/EmptyState'
import { Sheet } from '@/components/Sheet'
import { PageHeader } from './PageHeader'

/** Trang tạm cho màn hình chưa dựng; bước 11–14 thay bằng nội dung thật. */
export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="rounded-sheet border border-rule bg-sheet shadow-sheet">
        <EmptyState
          illustration="ruler"
          title="Trang này đang được hoàn thiện"
          description={description}
        />
      </div>
    </>
  )
}

/** Như trên nhưng nằm trong một tab của hồ sơ học sinh, nơi tiêu đề trang đã có sẵn. */
export function ComingSoonTab({ title, description }: { title: string; description: string }) {
  return (
    <Sheet title={title}>
      <EmptyState
        illustration="ruler"
        title="Phần này đang được hoàn thiện"
        description={description}
      />
    </Sheet>
  )
}
