import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { MessageCircle } from 'lucide-react'
import { useStore } from '../lib/store'
import { FogVeil } from '../fog/FogVeil'
import { useFogSwap } from '../fog/useFogSwap'
import { cn } from '../lib/utils'
import type { Item } from '../mock/closet'
import type { Outfit } from '../mock/narvis'
import { Contour } from './Contour'
import { Garment } from './Garment'
import { TryOnFigure } from './TryOnFigure'
import { RatingSlider } from './RatingSlider'
import { SunMark } from './SunMark'

export type CardView = 'pieces' | 'on'

interface Props {
  index: number
  total: number
  outfit: Outfit
  pieces: Item[]
  view: CardView
  onView: (view: CardView) => void
  onAsk: () => void
  onTalk: (score: number) => void
}

const plate = (n: number) => String(n).padStart(2, '0')

export function OutfitCard({ index, total, outfit, pieces, view, onView, onAsk, onTalk }: Props) {
  const { openItem, today, setToday } = useStore()
  const [formed, setFormed] = useState(false)
  const [rendered, setRendered] = useState(false)

  // Condense out of the fog; the try-on "renders" behind, a while later.
  useEffect(() => {
    const a = window.setTimeout(() => setFormed(true), 350)
    const b = window.setTimeout(() => setRendered(true), 3600 + index * 900)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [index])

  const find = (category: Item['category']) => pieces.find((p) => p.category === category)
  const upper = [find('Tops'), find('Outerwear')].filter((p) => !!p)
  const rows = [
    { grow: 'grow-[3.1]', pieces: upper },
    { grow: 'grow-[3.6]', pieces: [find('Bottoms')].filter((p) => !!p) },
    { grow: 'grow-[1.4]', pieces: [find('Shoes'), find('Extras')].filter((p) => !!p) },
  ]
  const ids = pieces.map((p) => p.id)
  const chosen = today?.items.join() === ids.join()

  return (
    <FogVeil veiled={!formed} appear colors={pieces.map((p) => p.color)} className="h-full">
      <article
        aria-label={`Outfit ${index + 1}: ${outfit.title}`}
        className={cn(
          'sheet chosen-sheet flex h-full flex-col transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-soft)]',
          // Chosen: the sheet lifts a little further off the paper and catches the morning.
          chosen && 'sheet-chosen is-chosen -translate-y-1',
        )}
      >
        <header className="flex items-start gap-3 px-5 pt-4">
          <span className={cn('num pt-[5px] text-[11px] leading-none', chosen ? 'text-ink-primary' : 'text-ink-slate/85')}>
            {plate(index + 1)}/{plate(total)}
          </span>
          <h3 className="voice flex-1 text-[22px] leading-[1.12] tracking-[-0.012em] text-balance">{outfit.title}</h3>
          <button type="button" onClick={onAsk} aria-label={`Ask about outfit ${index + 1}`} className="-mt-0.5 -mr-1.5 p-1.5 text-ink-muted transition-colors hover:text-ink-primary">
            <MessageCircle className="size-[18px]" strokeWidth={1.2} />
          </button>
        </header>

        <div className="flex gap-1.5 px-5 pt-2" role="tablist" aria-label="View">
          {(['pieces', 'on'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => onView(v)}
              className={`relative px-2.5 py-1.5 text-[12px] transition-colors ${view === v ? 'font-medium text-ink-slate' :'text-ink-muted hover:text-ink-primary'}`}
            >
              {v === 'pieces' ? 'Pieces' : 'On you'}
              {view === v && <Contour lines={2} seed={1} className="absolute inset-x-2 -bottom-1 !w-[calc(100%-1rem)]" />}
            </button>
          ))}
        </div>

        <div className="relative mt-1.5 min-h-0 flex-1 overflow-hidden">
          <motion.div
            className="flex h-full w-[200%] touch-pan-y select-none"
            initial={false}
            animate={{ x: view === 'pieces' ? '0%' : '-50%' }}
            transition={{ type: 'spring', duration: 0.36, bounce: 0 }}
            onPanEnd={(_, info) => {
              if (info.offset.x < -44) onView('on')
              else if (info.offset.x > 44) onView('pieces')
            }}
          >
            {/* Garment stack with its colour story down the left edge. */}
            <div className="flex w-1/2 flex-col" inert={view !== 'pieces'}>
              {rows.map((row, r) => (
                <div key={r} className={`relative flex min-h-0 basis-0 ${row.grow}`}>
                  {r < rows.length - 1 && <Contour seed={index + r} className="pointer-events-none absolute -bottom-1.5 left-5 !w-[calc(100%-2.5rem)]" />}
                  <div className="flex w-3 shrink-0 flex-col">
                    {row.pieces.map((p) => (
                      <span key={p.id} title={`${p.colorName} ${p.color}`} className="flex-1 transition-colors duration-700" style={{ background: p.color }} />
                    ))}
                  </div>
                  {row.pieces.map((p) => (
                    <Slot key={p.category} item={p} onOpen={() => openItem(p.id)} />
                  ))}
                </div>
              ))}
            </div>

            <div className="relative w-1/2" inert={view !== 'on'}>
              <FogVeil veiled={!rendered} colors={pieces.map((p) => p.color)} className="h-full">
                <div className="flex h-full flex-col bg-[linear-gradient(#efe6e0_0%,#f3ece5_72%,#e6dcd6_72%,#efe8e2_100%)]">
                  <TryOnFigure pieces={pieces} className="min-h-0 w-full flex-1 p-3" />
                  <p className="pb-2.5 text-center text-[11.5px] text-ink-muted">Mock render. The real one keeps every crease.</p>
                </div>
              </FogVeil>
              {!rendered && (
                <p className="voice absolute inset-x-0 bottom-8 text-center text-[15px] text-ink-muted italic">Still rendering.</p>
              )}
            </div>
          </motion.div>
        </div>

        <div className="px-5 pb-2.5">
          <Contour seed={index + 2} lines={3} className="mb-2.5" />
          <p className="voice min-h-[84px] text-[15.5px] leading-[1.45] tracking-[-0.003em] text-pretty">{outfit.note}</p>
          <div className="mt-3">
            <RatingSlider label={outfit.title} onTalk={onTalk} />
          </div>
          <button
            type="button"
            aria-pressed={chosen}
            onClick={() => setToday(chosen ? null : { title: outfit.title, items: ids })}
            className={cn(
              'mt-2 mb-1 w-full py-2.5 text-[13px]',
              chosen ? 'btn-ink' : 'btn-line',
              // Once another card is chosen, this one steps back but stays pressable.
              today && !chosen && '!border-hairline !text-ink-muted',
            )}
          >
            {chosen && <SunMark className="size-4" />}
            {chosen ? 'Wearing this today' : 'Wear this today'}
          </button>
        </div>
      </article>
    </FogVeil>
  )
}

/** One garment in the stack. A swap dissolves only this piece and rebuilds it. */
function Slot({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const [shown, veiled] = useFogSwap(item, item.id)
  return (
    <FogVeil veiled={veiled} colors={[shown.color, item.color]} className="min-w-0 flex-1">
      <button type="button" onClick={onOpen} aria-label={shown.label} title={shown.label} className="h-full w-full p-2">
        <Garment item={shown} shadow decorative className="h-full w-full" />
      </button>
    </FogVeil>
  )
}
