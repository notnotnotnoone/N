import { Check } from 'lucide-react'
import { FogVeil } from '../fog/FogVeil'
import { useStore } from '../lib/store'
import { cn } from '../lib/utils'
import type { Item, Outfit } from '../lib/types'
import { Contour } from './Contour'
import { ItemPhoto } from './ItemPhoto'
import { OutfitSlider } from './OutfitSlider'

interface Props {
  index: number
  outfit: Outfit
  pieces: Item[]
  chosen: boolean
  onChoose: () => void
}

const plate = (n: number) => String(n).padStart(2, '0')

/**
 * One outfit card inside the Daily Brief thread: a 2D mannequin stack of the
 * real garment photos (upper body / lower body / shoes+extras strip), a
 * visual-only 1–100 slider and "Wear this today".
 */
export function OutfitCard({ index, outfit, pieces, chosen, onChoose }: Props) {
  const { openItem } = useStore()

  const of = (category: Item['category']) => pieces.filter((p) => p.category === category)
  const tops = of('Tops')
  const outers = of('Outerwear')
  const bottoms = of('Bottoms')
  const shoes = of('Shoes')
  const extras = of('Extras')
  const known = new Set([...tops, ...outers, ...bottoms, ...shoes, ...extras].map((p) => p.id))
  const others = pieces.filter((p) => !known.has(p.id))
  const strip = [...shoes, ...extras, ...others]

  const hasUpper = tops.length + outers.length > 0
  const hasLower = bottoms.length > 0
  const upperTone = !hasLower && !strip.length ? 'top-[6%] h-[82%]' : !hasLower ? 'top-[4%] h-[70%]' : 'top-[2%] h-[52%]'
  const lowerTone = !hasUpper ? 'top-[12%] h-[72%]' : 'top-[46%] h-[44%]'

  return (
    <FogVeil veiled={false} appear colors={pieces.map((p) => p.color)} className="h-full">
      <article aria-label={`Outfit ${index + 1}: ${outfit.title}`} className="sheet flex h-full flex-col overflow-hidden">
        <header className="flex items-start gap-2.5 px-4 pt-3.5 pb-1">
          <span className="num mt-1.5 text-[10.5px] text-ink-muted">{plate(index + 1)}</span>
          <h3 className="voice flex-1 text-[19px] leading-[1.15] tracking-[-0.005em] text-balance">{outfit.title}</h3>
        </header>

        {/* 2D mannequin: upper body / lower body / shoes + extras strip. */}
        <div className="relative mx-3 mt-1 h-[290px] overflow-hidden rounded-[3px] bg-paper-garment/70">
          <Contour
            lines={3}
            seed={index + 1}
            className="pointer-events-none absolute inset-x-8 top-[44%] opacity-50"
          />

          {/* Lower body paints first; the upper body overlaps it at the waist.
              No z-index on the zones, so the garment blends can reach the paper. */}
          {hasLower && (
            <div className={cn('absolute inset-x-0 flex items-center justify-center', lowerTone)}>
              {bottoms.map((p) => (
                <Piece
                  key={p.id}
                  item={p}
                  onOpen={() => openItem(p.id)}
                  className={cn('h-full shrink-0', bottoms.length > 1 ? 'w-[48%]' : 'w-[64%]')}
                />
              ))}
            </div>
          )}

          {hasUpper && (
            <div className={cn('absolute inset-x-0 flex items-center justify-center', upperTone)}>
              {outers.map((p) => (
                <Piece
                  key={p.id}
                  item={p}
                  onOpen={() => openItem(p.id)}
                  className={cn(
                    'h-full shrink-0',
                    tops.length ? 'w-[58%]' : outers.length > 1 ? 'w-[48%]' : 'w-[62%]',
                  )}
                />
              ))}
              {tops.map((p) => (
                <Piece
                  key={p.id}
                  item={p}
                  onOpen={() => openItem(p.id)}
                  className={cn(
                    'h-full shrink-0',
                    outers.length ? 'w-[58%] -ml-[16%]' : tops.length > 1 ? 'w-[48%]' : 'w-[62%]',
                  )}
                />
              ))}
            </div>
          )}

          {strip.length > 0 && (
            <div className="absolute inset-x-0 bottom-1.5 flex h-[11%] items-center justify-center gap-3">
              {strip.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openItem(p.id)}
                  aria-label={p.label}
                  title={p.label}
                  className="h-full w-10 shrink-0 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <ItemPhoto item={p} className="mix-blend-darken" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-auto px-4 pt-2 pb-3.5">
          <OutfitSlider label={`outfit ${index + 1}: ${outfit.title}`} />
          <button
            type="button"
            aria-pressed={chosen}
            onClick={onChoose}
            className={cn('mt-2.5 w-full justify-center', chosen ? 'btn-ink !py-2.5' : 'btn-line')}
          >
            {chosen && <Check className="size-3.5" strokeWidth={1.8} />}
            {chosen ? 'Wearing this today' : 'Wear this today'}
          </button>
        </div>
      </article>
    </FogVeil>
  )
}

function Piece({
  item,
  onOpen,
  className,
}: {
  item: Item
  onOpen: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={item.label}
      title={`${item.label} · ${item.colorName}`}
      className={cn('p-1 transition-transform duration-200 ease-out hover:-translate-y-0.5', className)}
    >
      <ItemPhoto item={item} className="mix-blend-darken" />
    </button>
  )
}
