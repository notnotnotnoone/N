import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Category, Item } from '../lib/types'
import { cn } from '../lib/utils'
import { ItemPhoto } from './ItemPhoto'
import { HillLine } from './Shelf'

/** Roughly their sizes beside each other on a body: coats largest, shoes smallest. */
const SIZE: Record<Category, { w: string; h: string }> = {
  Outerwear: { w: 'w-[clamp(150px,17vw,260px)]', h: 'h-[clamp(188px,21.25vw,325px)]' },
  Tops: { w: 'w-[clamp(140px,13.5vw,206px)]', h: 'h-[clamp(175px,16.9vw,258px)]' },
  Bottoms: { w: 'w-[clamp(140px,14.2vw,218px)]', h: 'h-[clamp(175px,17.75vw,272px)]' },
  Shoes: { w: 'w-[clamp(130px,13.5vw,206px)]', h: 'h-[clamp(100px,10vw,150px)]' },
  Extras: { w: 'w-[clamp(120px,12vw,184px)]', h: 'h-[clamp(110px,12vw,180px)]' },
}

/**
 * One kind of clothing across the whole window: its name set large, its pieces
 * standing on one hill line. More than fit run off the edge and slide sideways.
 */
export function Terrace({
  category,
  items,
  flip,
  onOpen,
  onName,
}: {
  category: Category
  items: Item[]
  flip?: boolean
  onOpen: (id: string) => void
  onName: () => void
}) {
  const row = useRef<HTMLUListElement>(null)
  const [more, setMore] = useState({ left: false, right: false })

  useEffect(() => {
    const el = row.current
    if (!el) return
    const read = () =>
      setMore({ left: el.scrollLeft > 8, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 })
    const watch = new ResizeObserver(read)
    watch.observe(el)
    el.addEventListener('scroll', read, { passive: true })
    return () => {
      watch.disconnect()
      el.removeEventListener('scroll', read)
    }
  }, [items.length])

  const slide = (by: number) => row.current?.scrollBy({ left: by * row.current.clientWidth * 0.7, behavior: 'smooth' })

  return (
    <section aria-label={category} className="relative">
      <HillLine lines={2} className={cn('absolute inset-x-0 bottom-[60px]', flip && '-scale-x-100')} />
      <div className="relative gap-x-[clamp(24px,3.4vw,56px)] pl-4 sm:flex sm:items-end sm:pl-8 xl:pl-[max(32px,calc((100vw-1360px)/2+32px))]">
        <h3 className="shrink-0 sm:pb-[136px]">
          <button
            type="button"
            onClick={onName}
            title={`Show only ${category.toLowerCase()}`}
            className="voice text-[clamp(52px,6.6vw,108px)] leading-[0.8] tracking-[-0.04em] transition-colors hover:text-ink-slate"
          >
            {category}
          </button>
        </h3>
        <ul
          ref={row}
          className="flex min-w-0 flex-1 snap-x items-end gap-x-[clamp(8px,1.6vw,26px)] overflow-x-auto overflow-y-hidden pt-6 pr-4 [scrollbar-width:none] sm:pr-8"
        >
          {items.map((item) => (
            <li key={item.id} className={cn('shrink-0 snap-start', SIZE[category].w)}>
              <button type="button" onClick={() => onOpen(item.id)} className="group block w-full text-left">
                <span className={cn('block', SIZE[category].h)}>
                  <ItemPhoto
                    item={item}
                    className="object-bottom transition-transform duration-300 ease-out-soft group-hover:-translate-y-2"
                  />
                </span>
                <span className="mt-[52px] flex h-[52px] items-start justify-center gap-2.5 text-[15px] leading-snug">
                  <span
                    aria-hidden
                    className="mt-1 size-3 shrink-0 rounded-full border border-hairline-strong"
                    style={{ background: item.color }}
                  />
                  {item.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {(['left', 'right'] as const).map(
        (side) =>
          more[side] && (
            <button
              key={side}
              type="button"
              aria-label={side === 'left' ? `Earlier ${category.toLowerCase()}` : `More ${category.toLowerCase()}`}
              onClick={() => slide(side === 'left' ? -1 : 1)}
              className={cn(
                'absolute bottom-[190px] grid size-12 place-items-center rounded-full bg-paper-garment text-ink-slate shadow-[0_10px_26px_-12px_rgba(63,60,90,0.6)] transition-transform active:scale-95 max-sm:hidden',
                side === 'left' ? 'left-3' : 'right-3',
              )}
            >
              {side === 'left' ? <ChevronLeft className="size-6" strokeWidth={1.4} /> : <ChevronRight className="size-6" strokeWidth={1.4} />}
            </button>
          ),
      )}
    </section>
  )
}
