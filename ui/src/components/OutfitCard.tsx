import { Check } from 'lucide-react'
import { FogVeil } from '../fog/FogVeil'
import { useStore } from '../lib/store'
import { cn } from '../lib/utils'
import type { Item, Outfit } from '../lib/types'
import { OutfitFigure } from './OutfitFigure'
import { OutfitSlider } from './OutfitSlider'
import { HillLine, Shelf } from './Shelf'

interface Props {
  index: number
  outfit: Outfit
  pieces: Item[]
  chosen?: boolean
  onChoose?: () => void
  /** On the Quiet Room: already chosen, so only the clothes and their names. */
  today?: boolean
}

/** The name breaks in two around the clothes, as near the middle as its words allow. */
function halves(title: string): [string, string] {
  const words = title.trim().split(/\s+/)
  let best = 1
  for (let k = 1; k < words.length; k++) {
    const off = (n: number) => Math.abs(words.slice(0, n).join(' ').length - title.length / 2)
    if (off(k) < off(best)) best = k
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')]
}

/**
 * One outfit, given the whole window: the real garment photos laid out like a
 * body (upper over lower, shoes and extras beside) and standing on a hill line
 * that runs edge to edge, with the outfit's name set large on either side.
 */
export function OutfitCard({ index, outfit, pieces, chosen, onChoose, today }: Props) {
  const { openItem } = useStore()
  const [first, second] = halves(outfit.title)
  // Sized so the longest single word still fits its side of the clothes.
  const longest = Math.max(...outfit.title.split(/\s+/).map((w) => w.length), 6)
  const nameSize = `clamp(44px, ${Math.min(9.4, 57 / longest).toFixed(2)}cqw, 148px)`

  return (
    <FogVeil veiled={false} appear colors={pieces.map((p) => p.color)}>
      <article data-anchor aria-label={today ? outfit.title : `Outfit ${index + 1}: ${outfit.title}`} className="@container relative">
        <HillLine className="absolute inset-x-0 bottom-0 hidden @4xl:block" />
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
          <div className="@container">
            <div className="relative grid gap-x-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.24fr)_minmax(0,1fr)] @4xl:grid-rows-[1fr_auto]">
              <h3
                className="voice leading-[0.92] tracking-[-0.035em] @4xl:contents"
                style={{ fontSize: nameSize }}
              >
                <span className="@4xl:col-start-1 @4xl:row-start-1 @4xl:pt-[2svh]">{first}</span>{' '}
                {second && (
                  <span className="@4xl:col-start-3 @4xl:row-start-2 @4xl:self-end @4xl:pb-[72px] @4xl:text-right">{second}</span>
                )}
              </h3>

              <div className="relative @max-4xl:mt-6 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1">
                <div className="relative flex h-[min(120cqw,560px)] gap-1 pb-9 @4xl:pl-[5%] @4xl:h-[clamp(470px,calc(100svh-296px),860px)]">
                  <OutfitFigure pieces={pieces} />
                </div>
                <Shelf className="relative -mt-8 @4xl:hidden" />
              </div>

              <ul className="@max-4xl:mt-6 @4xl:col-start-3 @4xl:row-start-1 @4xl:justify-self-end @4xl:pt-[3svh]">
                {pieces.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => openItem(p.id)}
                      className="flex min-h-10 items-center gap-3 text-left text-[17px] underline decoration-transparent underline-offset-4 transition-colors hover:decoration-ink-slate/50"
                    >
                      <span aria-hidden className="size-3.5 shrink-0 rounded-full border border-hairline-strong" style={{ background: p.color }} />
                      {p.label}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="@max-4xl:mt-6 @4xl:col-start-1 @4xl:row-start-2 @4xl:max-w-[340px] @4xl:pb-[72px]">
                {today ? (
                  <p className="voice @max-4xl:hidden text-[clamp(24px,2.2vw,34px)] leading-none tracking-[-0.01em] italic">Wearing today</p>
                ) : (
                  <>
                    <OutfitSlider label={`outfit ${index + 1}: ${outfit.title}`} />
                    <button
                      type="button"
                      aria-pressed={chosen}
                      onClick={onChoose}
                      className={cn('mt-5 w-full justify-center !py-3.5 !text-[16px]', chosen ? 'btn-ink' : 'btn-line')}
                    >
                      {chosen && <Check className="size-[18px]" strokeWidth={1.8} />}
                      {chosen ? 'Wearing this today' : 'Wear this today'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    </FogVeil>
  )
}
