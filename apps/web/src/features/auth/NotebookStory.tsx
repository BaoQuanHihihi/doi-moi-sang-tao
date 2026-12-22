import { cn } from 'cn'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { StatusStamp } from '@/components/skills/StatusStamp'

/** Trình tự một lần khi mở trang: tô dạ quang chỗ sai → lời phê → hai lần làm đúng → đóng mộc. */
const TIMELINE = { mark: 0.35, remark: 0.95, firstTick: 1.5, secondTick: 1.8, stamp: 2.25 } as const
const PEN_EASE = [0.22, 0.8, 0.3, 1] as const

interface EntryProps {
  date: string
  children: ReactNode
}

/** Một lần làm bài: ngày ghi ngoài lề đỏ, bài làm nằm trên dòng kẻ. */
function Entry({ date, children }: EntryProps) {
  return (
    <li className="relative flex h-16 items-end pb-2">
      <span className="absolute right-full bottom-2 mr-10 text-sm font-medium text-ink-soft tabular-nums">
        {date}
      </span>
      {children}
    </li>
  )
}

const Working = ({ children }: { children: ReactNode }) => (
  <span className="relative font-pupil text-xl leading-10 whitespace-nowrap text-pen-blue sm:text-2xl [&_sup]:-top-[0.55em] [&_sup]:text-[0.62em]">
    {children}
  </span>
)

function Tick({ delay }: { delay: number }) {
  return (
    <svg
      viewBox="0 0 40 32"
      className="mb-1 ml-4 h-8 w-10 shrink-0 text-filled"
      fill="none"
      aria-hidden="true"
    >
      <motion.path
        d="M5 18c4 3 6 6 8 10C18 16 26 8 36 3"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ delay, duration: 0.3, ease: PEN_EASE }}
      />
    </svg>
  )
}

/**
 * Trang vở kể trọn vòng lặp của sản phẩm bằng một kỹ năng thật:
 * em nhân số mũ thay vì cộng → gia sư đánh dấu và nhắc → hai đề sau đều đúng → "Đã lấp" (đúng quy tắc F09).
 */
export function NotebookStory({ className }: { className?: string }) {
  return (
    <figure className={cn('relative', className)}>
      <figcaption className="sr-only">
        Ví dụ một kỹ năng của học sinh: ngày 24/11 làm sai phép nhân hai lũy thừa cùng cơ số, gia sư
        nhắc cộng số mũ, ngày 1/12 và 8/12 làm đúng nên kỹ năng được đóng dấu Đã lấp.
      </figcaption>
      <div aria-hidden="true">
        <p className="flex h-16 items-end pb-2 text-base font-bold sm:text-lg">
          Nhân hai lũy thừa cùng cơ số
        </p>
        <ul>
          <Entry date="24/11">
            <span className="relative">
              <motion.span
                className="absolute inset-x-[-0.4rem] top-1 bottom-0 origin-left -rotate-1 rounded-sm bg-highlight/35"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: TIMELINE.mark, duration: 0.5, ease: PEN_EASE }}
              />
              <Working>
                2<sup>3</sup> · 2<sup>2</sup> = 2<sup>6</sup>
              </Working>
            </span>
          </Entry>
          <motion.li
            className="flex h-16 items-end pb-1 font-remark text-lg leading-8 text-pen-red"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: TIMELINE.remark, duration: 0.4 }}
          >
            Cộng số mũ nhé: 3 + 2 = 5
          </motion.li>
          <Entry date="1/12">
            <Working>
              5<sup>4</sup> · 5 = 5<sup>5</sup>
            </Working>
            <Tick delay={TIMELINE.firstTick} />
          </Entry>
          <Entry date="8/12">
            <Working>
              3<sup>2</sup> · 3<sup>4</sup> = 3<sup>6</sup>
            </Working>
            <Tick delay={TIMELINE.secondTick} />
            <motion.span
              className="mb-1 ml-6 max-sm:absolute max-sm:top-18 max-sm:left-24"
              initial={{ opacity: 0, scale: 1.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: TIMELINE.stamp, duration: 0.22, ease: 'easeIn' }}
            >
              <StatusStamp status="filled" size="lg" className="bg-sheet -rotate-6" />
            </motion.span>
          </Entry>
        </ul>
      </div>
    </figure>
  )
}
