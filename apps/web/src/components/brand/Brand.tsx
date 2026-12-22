import { cn } from 'cn'

/** Dấu tick bút trắng trên vệt dạ quang; cùng hình với favicon. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-9', className)} aria-hidden="true">
      <rect width="32" height="32" rx="5" fill="#1b2a41" />
      <path d="M6 21c5-2 12-1 20-2l-.4 6C18 25.5 12 25 6.4 26.5Z" fill="#ffd84d" />
      <path
        d="m8 15 5.5 6L25 7"
        fill="none"
        stroke="#fffefb"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
