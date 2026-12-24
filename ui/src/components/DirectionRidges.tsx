import { ArrowRight, Check } from 'lucide-react'
import { motion } from 'motion/react'
import { conifers, ridge, shift } from '../fog/ridge'
import type { Direction } from '../lib/types'

const INK = 'var(--ink-primary)'
const PALE = 'var(--paper-garment)'

/** Far to near, as in the painting: each ridge is deeper than the one behind it. */
const RIDGES = [
  { paint: '#dfc7c4', text: INK, ys: [30, 14, 22, 34, 26, 12, 20, 32, 24, 10, 18, 30, 22], trees: 0 },
  { paint: '#c4b2be', text: INK, ys: [18, 28, 36, 22, 12, 20, 34, 28, 14, 22, 34, 24, 14], trees: 0 },
  { paint: '#a5a4bd', text: INK, ys: [34, 24, 12, 20, 32, 36, 24, 12, 18, 30, 26, 12, 20], trees: 70 },
  { paint: '#5b6a95', text: PALE, ys: [14, 20, 32, 36, 22, 12, 22, 34, 30, 16, 12, 24, 34], trees: 110 },
  { paint: '#3b4b75', text: PALE, ys: [30, 34, 20, 12, 22, 34, 28, 14, 20, 34, 36, 22, 12], trees: 150 },
].map((r, i) => ({
  ...r,
  hill: ridge(r.ys, 66),
  lines: [6, 13].map((by) => ridge(shift(r.ys, by))),
  forest: r.trees ? conifers(r.ys, r.trees, 20 + i * 9, 10 + i) : '',
}))
export const NEAREST = RIDGES[4].paint

/**
 * The directions as the landscape itself: one ridge each, stacked far to near
 * across the whole window. The one you point at leans toward you.
 */
export function DirectionRidges({
  directions,
  onPick,
  queuedDirectionId,
  rise,
}: {
  directions: Direction[]
  onPick: (direction: Direction) => void
  /** Clicked while Narvis was still finishing the previous turn; shown as chosen right away. */
  queuedDirectionId?: string | null
  /** Come up one after another when they first arrive. */
  rise?: boolean
}) {
  if (!directions.length) return null
  // Always end on the nearest ridge, however many directions there are.
  const layer = (i: number) =>
    RIDGES[directions.length <= 5 ? 5 - directions.length + i : Math.round((i * 4) / (directions.length - 1))]

  return (
    <ul data-anchor className="@container relative isolate w-full overflow-x-clip pt-11">
      {directions.map((d, i) => {
        const r = layer(i)
        const chosen = !!d.picked || queuedDirectionId === d.id
        return (
          <motion.li
            key={d.id}
            initial={rise ? { y: 180 + i * 70 } : false}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, delay: i * 0.07, ease: [0.22, 0.8, 0.2, 1] }}
            className="group relative -mt-11"
            style={{ color: r.text }}
          >
            <svg
              aria-hidden
              viewBox="0 0 1440 66"
              preserveAspectRatio="none"
              className="pointer-events-none absolute top-0 left-1/2 h-[66px] w-[max(100%,1440px)] max-w-none -translate-x-1/2 overflow-visible"
            >
              {r.forest && <path d={r.forest} fill={r.paint} />}
              <path d={r.hill} fill={r.paint} />
              {r.lines.map((line) => (
                <path key={line} d={line} fill="none" stroke="#fbf3ec" strokeOpacity="0.3" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            {/* Runs on under the next crest, so no sky shows through while the ridges rise. */}
            <span aria-hidden className="absolute inset-x-0 top-[65px]" style={{ background: r.paint, bottom: i < directions.length - 1 ? -110 : 0 }} />
            <button
              type="button"
              aria-pressed={chosen}
              onClick={() => onPick(d)}
              className="relative block w-full pt-12 pb-14 text-left @4xl:pb-11 group-last:pb-[108px] -outline-offset-8 focus-visible:outline-current"
            >
              <span className="mx-auto grid min-h-[clamp(42px,5svh,84px)] max-w-[1360px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 px-4 sm:px-8 @4xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)_7rem]">
                <span className="voice text-[clamp(30px,3.5cqw,60px)] leading-none tracking-[-0.022em] transition-transform duration-300 ease-out-soft group-hover:translate-x-2.5">{d.title}</span>
                <span className="text-[16px] leading-[1.45] @max-4xl:col-start-1 @max-4xl:row-start-2 @4xl:text-[17px]">{d.line}</span>
                <span className="flex items-center justify-end gap-1.5 text-[15px] font-medium @max-4xl:col-start-2 @max-4xl:row-span-2 @max-4xl:row-start-1">
                  {chosen ? (
                    <>
                      <Check className="size-[18px]" strokeWidth={1.8} />
                      {d.picked ? 'Chosen' : 'Next up'}
                    </>
                  ) : (
                    <ArrowRight aria-hidden className="size-6 transition-transform duration-300 ease-out-soft group-hover:translate-x-1.5" strokeWidth={1.3} />
                  )}
                </span>
              </span>
            </button>
          </motion.li>
        )
      })}
    </ul>
  )
}
