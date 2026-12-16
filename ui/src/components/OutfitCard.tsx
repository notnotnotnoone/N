import { useEffect, useState } from 'react'
import { Check, MessageCircle } from 'lucide-react'
import { FogVeil } from '../fog/FogVeil'
import { useFogSwap } from '../fog/useFogSwap'
import { cn } from '../lib/utils'
import type { Item, Outfit } from '../lib/types'
import { useStore } from '../lib/store'
import { Contour } from './Contour'
import { ItemPhoto } from './ItemPhoto'

interface Props {
  index: number
  total: number
  outfit: Outfit
  pieces: Item[]
  chosen: boolean
  onChoose: () => void
  onAsk: () => void
}

const plate = (n: number) => String(n).padStart(2, '0')

export function OutfitCard({ index, total, outfit, pieces, chosen, onChoose, onAsk }: Props) {
  const { openItem } = useStore()
  const [formed, setFormed] = useState(false)

  useEffect(() => {
    const a = window.setTimeout(() => setFormed(true), 250)
    return () => window.clearTimeout(a)
  }, [])

  const find = (category: Item['category']) => pieces.find((p) => p.category === category)
  const upper = [find('Tops'), find('Outerwear')].filter((p): p is Item => !!p)
  const rows = [
    { grow: 'grow-[3.1]', pieces: upper },
    { grow: 'grow-[3.6]', pieces: [find('Bottoms')].filter((p): p is Item => !!p) },
    { grow: 'grow-[1.4]', pieces: [find('Shoes'), find('Extras')].filter((p): p is Item => !!p) },
  ]
  const remaining = pieces.filter((p) => !rows.some((r) => r.pieces.some((x) => x.id === p.id)))
  if (remaining.length) rows[rows.length - 1].pieces.push(...remaining)

  return (
    <FogVeil veiled={!formed} appear colors={pieces.map((p) => p.color)} className="h-full">
      <article aria-label={`Outfit ${index + 1}: ${outfit.title}`} className="sheet flex h-full flex-col">
        <header className="flex items-start gap-3 px-4 pt-3.5">
          <span className="num pt-1 text-[10.5px] text-ink-muted">
            {plate(index + 1)}/{plate(total)}
          </span>
          <h3 className="voice flex-1 text-[19px] leading-tight">{outfit.title}</h3>
          <button type="button" onClick={onAsk} aria-label={`Ask about outfit ${index + 1}`} className="-mt-0.5 p-1 text-ink-muted hover:text-ink-primary">
            <MessageCircle className="size-4" strokeWidth={1.2} />
          </button>
        </header>

        <div className="relative mt-1 min-h-0 flex-1 overflow-hidden">
          <div className="flex h-full flex-col">
            {rows.map((row, r) => (
              <div key={r} className={`relative flex min-h-0 basis-0 ${row.grow}`}>
                {r < rows.length - 1 && <Contour seed={index + r} className="pointer-events-none absolute -bottom-1.5 left-5 !w-[calc(100%-2.5rem)]" />}
                <div className="flex w-3 shrink-0 flex-col">
                  {row.pieces.map((p) => (
                    <span key={p.id} title={`${p.colorName} ${p.color}`} className="flex-1 transition-colors duration-700" style={{ background: p.color }} />
                  ))}
                </div>
                {row.pieces.length === 0 && <div className="flex-1" />}
                {row.pieces.map((p) => (
                  <Slot key={p.id} item={p} onOpen={() => openItem(p.id)} />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="px-4 pb-2">
          <Contour seed={index + 2} lines={3} className="mb-2" />
          <p className="voice max-h-[96px] min-h-[72px] overflow-y-auto text-[14.5px] leading-[1.42] text-pretty">{outfit.note}</p>
          <p className="mt-2 text-[11px] text-ink-muted">Ratings and try-on arrive in later spikes.</p>
          <button
            type="button"
            aria-pressed={chosen}
            onClick={onChoose}
            className={cn('mt-2 mb-1 w-full justify-center', chosen ? 'btn-ink !py-2' : 'btn-line')}
          >
            {chosen && <Check className="size-3.5" strokeWidth={1.8} />}
            {chosen ? 'Wearing this today' : 'Wear this today'}
          </button>
        </div>
      </article>
    </FogVeil>
  )
}

/** One garment in the stack. A swap dissolves only this piece and rebuilds it. */
function Slot({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const [shown, veiled] = useFogSwap(item, `${item.id}:${item.photos.cleaned ?? item.photos.raw}`)
  return (
    <FogVeil veiled={veiled} colors={[shown.color, item.color]} className="min-w-0 flex-1">
      <button type="button" onClick={onOpen} aria-label={shown.label} title={shown.label} className="h-full w-full p-1.5">
        <ItemPhoto item={shown} className="transition-transform duration-200 ease-out hover:-translate-y-0.5" />
      </button>
    </FogVeil>
  )
}
