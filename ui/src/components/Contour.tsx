import { cn } from '../lib/utils'

/** A contour stroke: the app's divider, shelf and section mark. */
const PATHS = [
  'M0 6C90 2 170 2 260 5S430 10 520 6S700 1 800 5S940 9 1000 5',
  'M0 5C70 8 150 9 240 6S420 2 510 5S690 10 790 6S930 2 1000 6',
  'M0 7C110 4 190 1 300 4S470 9 580 7S760 2 860 4S960 7 1000 6',
  'M0 4C80 4 160 8 270 8S440 3 540 3S720 8 830 8S950 5 1000 4',
]

export function Contour({ seed = 0, lines = 1, className }: { seed?: number; lines?: 1 | 2 | 3; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 1000 ${12 + (lines - 1) * 4}`}
      preserveAspectRatio="none"
      className={cn('block w-full shrink-0 text-ink-slate', className)}
      style={{ height: 12 + (lines - 1) * 4 }}
    >
      {Array.from({ length: lines }, (_, i) => (
        <path
          key={i}
          d={PATHS[seed % PATHS.length]}
          transform={`translate(0 ${i * 4})`}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.28 - i * 0.09}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
