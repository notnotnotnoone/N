import { ArrowUpRight, Check } from 'lucide-react'
import { cn } from '../lib/utils'
import type { Direction } from '../lib/types'

/**
 * Clickable directions that live inside the assistant's message.
 * Grid expands to fill however many directions Narvis actually offers.
 */
export function DirectionCards({
  directions,
  onPick,
  queuedDirectionId,
}: {
  directions: Direction[]
  onPick: (direction: Direction) => void
  /** Clicked while Narvis was still finishing the previous turn; shown as chosen right away. */
  queuedDirectionId?: string | null
}) {
  if (!directions.length) return null
  const count = directions.length
  const gridCols =
    count === 1
      ? 'grid-cols-1'
      : count === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : count === 3
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          : count === 4
            ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
  return (
    <ul className={cn('mt-5 grid gap-3', gridCols)}>
      {directions.map((d, i) => {
        const chosen = !!d.picked || queuedDirectionId === d.id
        return (
          <li key={d.id} className="h-full">
            <button
              type="button"
              aria-pressed={chosen}
              onClick={() => onPick(d)}
              className={cn(
                'group relative flex h-full min-h-[158px] w-full flex-col rounded-[4px] border bg-paper-garment/75 px-4 pt-3.5 pb-3 text-left transition-all duration-300 ease-out',
                chosen
                  ? 'border-ink-slate/70 bg-paper-garment shadow-[0_12px_26px_-16px_rgba(63,80,123,0.5)]'
                  : 'border-hairline hover:-translate-y-1 hover:border-ink-slate/45 hover:bg-paper-garment hover:shadow-[0_16px_30px_-18px_rgba(63,60,90,0.4)]',
              )}
            >
              <span className="flex items-center justify-between">
                <span className="num text-[10px] text-ink-muted">{String(i + 1).padStart(2, '0')}</span>
                {chosen ? (
                  <span className="grid size-5 place-items-center rounded-full bg-ink-slate text-paper-garment">
                    <Check className="size-3" strokeWidth={2} />
                  </span>
                ) : (
                  <ArrowUpRight
                    className="size-3.5 -translate-x-0.5 translate-y-0.5 text-ink-muted opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                    strokeWidth={1.4}
                  />
                )}
              </span>
              <span className="voice mt-2 block text-[19px] leading-[1.14] tracking-[-0.005em] text-balance">{d.title}</span>
              <span className="mt-2 block text-[12.5px] leading-[1.5] text-ink-primary/70">{d.line}</span>
              <span className="mt-auto pt-3 text-[11px] text-ink-muted/90">
                {chosen ? (d.picked ? 'Chosen' : 'Next up') : 'Pick this direction'}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
