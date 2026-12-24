import { cn } from '../lib/utils'

/** The line clothes stand on. Its ends meet, so neighbours in a row share one shelf. */
export function Shelf({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 300 14" preserveAspectRatio="none" className={cn('block h-3.5 w-full text-ink-slate', className)}>
      {[0, 4].map((y) => (
        <path
          key={y}
          d="M0 5C40 5 60 2 100 2S190 8 230 8S275 5 300 5"
          transform={`translate(0 ${y})`}
          fill="none"
          stroke="currentColor"
          strokeOpacity={y ? 0.18 : 0.42}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}

/** The ground clothes stand on when it runs from one edge of the window to the other. */
export function HillLine({ lines = 4, className }: { lines?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className={cn('pointer-events-none h-[60px] w-full overflow-visible', className)}>
      {[0, 9, 19, 30].slice(0, lines).map((y, i) => (
        <path
          key={y}
          d="M0 14C150 30 300 34 470 27S800 22 960 27S1260 20 1440 4"
          transform={`translate(0 ${y})`}
          fill="none"
          stroke="var(--ink-slate)"
          strokeOpacity={0.42 - i * 0.1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
