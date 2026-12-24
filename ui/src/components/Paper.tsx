import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '../lib/utils'

const EDGE = 'C120 66 210 30 360 26S640 62 800 54S1080 12 1220 16S1390 40 1440 34'

/**
 * The near hill: a sheet of alabaster rising in front of the painting. Its crest
 * carries the contour lines; everything that needs a clean ground sits on it.
 */
export function Paper({ className, children, rise }: { className?: string; children: ReactNode; rise?: boolean }) {
  return (
    <motion.section
      initial={rise ? { y: '40vh' } : false}
      animate={{ y: 0 }}
      transition={{ duration: 1.1, ease: [0.22, 0.8, 0.2, 1] }}
      className={cn('paper relative', className)}
    >
      <Crest className="absolute inset-x-0 bottom-[calc(100%-1px)] h-[clamp(44px,6.6vw,96px)]" />
      <div className="relative">{children}</div>
    </motion.section>
  )
}

/** The hill's top edge, for when the paper starts again below a painted band. */
export function Crest({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 96"
      preserveAspectRatio="none"
      className={cn('pointer-events-none block w-full overflow-visible', className)}
    >
      <path d={`M0 60${EDGE}V97H0Z`} fill="var(--paper-garment)" />
      {[0, 9, 19, 30].map((y, i) => (
        <path
          key={y}
          d={`M0 60${EDGE}`}
          transform={`translate(0 ${y})`}
          fill="none"
          stroke="var(--ink-slate)"
          strokeOpacity={0.34 - i * 0.08}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
