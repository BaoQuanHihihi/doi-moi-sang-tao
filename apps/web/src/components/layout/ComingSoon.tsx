import { EmptyState } from '@/components/feedback/EmptyState'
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
