import { conifers, ridge, shift } from '../fog/ridge'
import { useStore } from '../lib/store'

const HILL = [30, 22, 34, 46, 38, 20, 14, 28, 44, 36, 18, 26, 40]
const EDGE = ridge(HILL, 90)
const LINES = [7, 15].map((by) => ridge(shift(HILL, by)))
const TREES = conifers(HILL, 170, 34, 17)

/**
 * The real vault note, read-only in Spike 1. Editing arrives in Spike 2.
 * It closes the page: the last ridge at dusk, with what Narvis has learned on it.
 */
export function TasteNotePanel({ className }: { className?: string }) {
  const { tasteNote } = useStore()
  const lines = tasteNote
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  return (
    <section aria-labelledby="taste-title" className={`relative overflow-x-clip bg-[#3b4b75] text-paper-garment ${className ?? ''}`}>
      <svg
        aria-hidden
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-[calc(100%-1px)] left-1/2 h-[90px] w-[max(100%,1440px)] max-w-none -translate-x-1/2 overflow-visible"
      >
        <path d={TREES} fill="#3b4b75" />
        <path d={EDGE} fill="#3b4b75" />
        {LINES.map((line) => (
          <path key={line} d={line} fill="none" stroke="#fbf3ec" strokeOpacity="0.26" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="mx-auto max-w-[1360px] px-4 pt-10 pb-24 sm:px-8 lg:pt-14 lg:pb-32">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
          <h2 id="taste-title" className="voice text-[clamp(26px,2.4vw,36px)] leading-none tracking-[-0.01em] italic">
            Taste Note
          </h2>
          <p className="text-[15px] leading-relaxed text-paper-garment/85">
            What I’ve learned. Editing turns on with memory in Spike 2.
          </p>
        </div>

        {lines.length === 0 ? (
          <p className="voice mt-10 max-w-[18em] text-[clamp(30px,4.4vw,68px)] leading-[1.06] tracking-[-0.025em]">
            Nothing written yet. A blank page is a fine place to start.
          </p>
        ) : (
          <ul className="mt-10 space-y-[0.5em] text-[clamp(30px,4.4vw,68px)]">
            {lines.map((line, i) => (
              <li key={i} className="voice max-w-[20em] leading-[1.06] tracking-[-0.025em] text-balance">
                {line}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
