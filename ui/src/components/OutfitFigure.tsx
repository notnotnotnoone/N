import { useStore } from '../lib/store'
import { cn } from '../lib/utils'
import type { Item } from '../lib/types'
import { ItemPhoto } from './ItemPhoto'

/** Real garment photos laid out like a body: upper over lower, shoes and extras beside. Fills a flex row of set height. */
export function OutfitFigure({ pieces }: { pieces: Item[] }) {
  const { openItem } = useStore()
  const of = (category: Item['category']) => pieces.filter((p) => p.category === category)
  const upper = [...of('Outerwear'), ...of('Tops')]
  const lower = of('Bottoms')
  const side = pieces.filter((p) => !upper.includes(p) && !lower.includes(p))
  /** Cut-outs may overlap like worn clothes; uncut photos need their own space. */
  const layered = [...upper, ...lower].every((p) => p.photos.cleaned)

  return (
    <>
      <div className="relative min-w-0 flex-1">
        {lower.length > 0 && (
          <div className={cn('absolute inset-x-0 bottom-0 flex justify-center', !upper.length ? 'top-0' : layered ? 'top-[41%]' : 'top-[51%]')}>
            {lower.map((p) => (
              <Piece key={p.id} item={p} onOpen={() => openItem(p.id)} className="max-w-[80%] min-w-0 flex-1" stand />
            ))}
          </div>
        )}
        {upper.length > 0 && (
          <div className={cn('absolute inset-x-0 top-0 flex justify-center', layered ? '' : 'gap-2', lower.length ? 'h-[49%]' : 'h-full')}>
            {upper.map((p, i) => (
              <Piece
                key={p.id}
                item={p}
                onOpen={() => openItem(p.id)}
                className={cn('max-w-[78%] min-w-0 flex-1', layered && i > 0 && '-ml-[14%]')}
              />
            ))}
          </div>
        )}
      </div>
      {side.length > 0 && (
        <div className="flex w-[25%] shrink-0 flex-col justify-end gap-2">
          {side.map((p) => (
            <Piece key={p.id} item={p} onOpen={() => openItem(p.id)} className="h-[19%] min-h-0" stand />
          ))}
        </div>
      )}
    </>
  )
}

function Piece({ item, onOpen, className, stand }: { item: Item; onOpen: () => void; className?: string; stand?: boolean }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={item.label}
      title={`${item.label} · ${item.colorName}`}
      className={cn('block transition-transform duration-200 ease-out-soft hover:-translate-y-1', className)}
    >
      <ItemPhoto item={item} className={stand ? 'object-bottom' : undefined} />
    </button>
  )
}
