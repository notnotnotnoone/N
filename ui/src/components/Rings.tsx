import { cn } from '../lib/utils'

/** Closed contour lines, like high ground on a map: the clear top is where a photo goes. */
const RINGS = [0, 13, 28, 46].map((inset) => {
  const points = Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2
    const soft = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72
    const drift = 1 + 0.028 * Math.sin(3 * a + 0.8 + inset * 0.012) + 0.02 * Math.sin(5 * a + 2.1 - inset * 0.01)
    const x = 500 + (478 - inset) * soft(Math.cos(a)) * drift
    const y = 200 + (184 - inset * 0.8) * soft(Math.sin(a)) * drift
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })
  return `M${points.join('L')}Z`
})

export function Rings({ lit }: { lit?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 1000 400" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
      {RINGS.map((d, i) => (
        <path
          key={d}
          d={d}
          stroke="var(--ink-slate)"
          strokeOpacity={0.16 + i * 0.12}
          strokeWidth={i === RINGS.length - 1 ? 1.4 : 1}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className={cn(
            'transition-[fill] duration-300',
            i < RINGS.length - 1 ? 'fill-transparent' : lit ? 'fill-mist-peach/70' : 'fill-transparent group-hover:fill-mist-peach/30',
          )}
        />
      ))}
    </svg>
  )
}
