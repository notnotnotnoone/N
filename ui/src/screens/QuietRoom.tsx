import { useState } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { ArrowRight, Plus } from 'lucide-react'
import { useStore } from '../lib/store'
import { Contour } from '../components/Contour'
import { ItemPhoto } from '../components/ItemPhoto'
import { OutfitCard } from '../components/OutfitCard'
import { Paper } from '../components/Paper'
import { Shelf } from '../components/Shelf'
import { TasteNotePanel } from '../components/TasteNotePanel'
import { Terrace } from '../components/Terrace'
import { CATEGORIES, type Category } from '../lib/types'

/** The closet reads down the body. */
const BODY: Category[] = ['Outerwear', 'Tops', 'Bottoms', 'Shoes', 'Extras']

export function QuietRoom() {
  const { items, brief, go, openItem, refresh } = useStore()
  const [filter, setFilter] = useState<Category | 'All'>('All')
  const shown = filter === 'All' ? items : items.filter((i) => i.category === filter)
  const chosen = brief?.outfits.find((o) => o.id === brief.chosenOutfitId)
  const todays = chosen?.items.map((id) => items.find((i) => i.id === id)).filter((i) => !!i) ?? []

  const empty = items.length === 0

  return (
    <>
      <section className={`mx-auto max-w-[1360px] px-4 pt-[clamp(20px,5svh,64px)] sm:px-8 ${chosen ? 'min-h-[calc(100svh-250px)]' : 'min-h-[calc(100svh-190px)]'}`}>
        <h1 className="voice leading-[0.9] tracking-[-0.04em]">
          <span className="block text-[min(15.4vw,clamp(56px,14svh,132px))]">Good morning.</span>{' '}
          <span className="mt-[0.35em] block text-[clamp(28px,4.6svh,48px)] leading-none tracking-[-0.025em]">The room is ready.</span>
        </h1>
        <p className="voice mt-4 max-w-[26em] text-[clamp(18px,1.5vw,22px)] leading-snug text-ink-primary/90 italic">
          {empty
            ? 'The closet is empty for now. Add a few real pieces and I will have something to work with.'
            : chosen
              ? `You’re wearing “${chosen.title}”. I approve, quietly.`
              : 'Tell me about today and I’ll lay out the options.'}
        </p>
        <div className="mt-5 flex sm:mt-7 flex-wrap items-center gap-3">
          <button type="button" onClick={() => go('brief')} className="btn-ink !px-7 !py-3.5 !text-[16px] sm:!px-8 sm:!py-4 sm:!text-[17px]">
            Start Daily Brief <ArrowRight className="size-[18px]" strokeWidth={1.5} />
          </button>
          {empty && (
            <button type="button" onClick={() => go('intake')} className="btn-line !border-transparent bg-paper-garment !px-6 !py-3.5 !text-[16px] sm:!px-7 sm:!py-4 sm:!text-[17px]">
              Add pieces
            </button>
          )}
        </div>
      </section>

      <Paper>
        <div className="pt-10 pb-[170px]">
          {chosen && todays.length > 0 && (
            <section aria-label="Wearing today" className="mb-24">
              <OutfitCard index={0} outfit={chosen} pieces={todays} today />
            </section>
          )}
          <section aria-labelledby="closet-title">
            <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <h2 id="closet-title" className="voice text-[clamp(40px,4.2vw,60px)] leading-none tracking-[-0.02em]">
                Closet
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => void refresh()} className="btn-line !border-transparent text-ink-muted">
                  Refresh
                </button>
                <button type="button" onClick={() => go('intake')} className="btn-line">
                  <Plus className="size-4" strokeWidth={1.5} /> Add pieces
                </button>
              </div>
            </div>

            {items.length > 0 && (
              <div role="group" aria-label="Filter the closet" className="mt-5 -ml-3 flex flex-wrap">
                <LayoutGroup>
                  {(['All', ...CATEGORIES] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={filter === c}
                      onClick={() => setFilter(c)}
                      className={`relative min-h-11 px-3 text-[15px] ${filter === c ? 'font-medium text-ink-slate' : 'text-ink-muted hover:text-ink-primary'}`}
                    >
                      {c}{' '}
                      <span className="text-[13px] tabular-nums opacity-80">
                        {c === 'All' ? items.length : items.filter((i) => i.category === c).length}
                      </span>
                      {filter === c && (
                        <motion.span
                          layoutId="filter-mark"
                          transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
                          className="absolute right-3 bottom-0 left-3"
                        >
                          <Contour lines={2} seed={3} />
                        </motion.span>
                      )}
                    </button>
                  ))}
                </LayoutGroup>
              </div>
            )}
            </div>

            {filter === 'All' && !empty ? (
              <div className="mt-6 space-y-[clamp(28px,4vw,64px)]">
                {BODY.map((c) => ({ c, pieces: items.filter((i) => i.category === c) }))
                  .filter((t) => t.pieces.length > 0)
                  .map(({ c, pieces }, i) => (
                    <Terrace key={c} category={c} items={pieces} flip={i % 2 === 1} onOpen={openItem} onName={() => setFilter(c)} />
                  ))}
              </div>
            ) : shown.length === 0 ? (
              <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-8">
                <Shelf />
                <p className="voice mt-8 text-[28px] leading-tight">Nothing here yet.</p>
                <p className="mt-2 max-w-[52ch] text-[16px] leading-relaxed text-ink-muted">
                  Add real clothes in Intake. I’ll clean them up, describe them, and you approve what goes in.
                </p>
              </div>
            ) : (
              <ul className="mx-auto mt-8 grid max-w-[1360px] grid-cols-2 gap-y-12 px-4 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] sm:px-8">
                {shown.map((item) => (
                  <li key={item.id}>
                    <Garment item={item} onOpen={() => openItem(item.id)} className="h-[clamp(190px,23vw,330px)]" />
                  </li>
                ))}
              </ul>
            )}
          </section>

        </div>
        <TasteNotePanel />
      </Paper>
    </>
  )
}

/** A garment standing on the shelf it shares with its neighbours. */
function Garment({
  item,
  onOpen,
  className,
}: {
  item: Parameters<typeof ItemPhoto>[0]['item']
  onOpen: () => void
  className: string
}) {
  return (
    <button type="button" onClick={onOpen} className="group block w-full text-left">
      <span className={`block px-[9%] ${className}`}>
        <ItemPhoto
          item={item}
          className="object-bottom transition-transform duration-300 ease-out-soft group-hover:-translate-y-2"
        />
      </span>
      <Shelf className="mt-1" />
      <span className="mt-2.5 block px-3 text-[16px] leading-snug font-medium">{item.label}</span>
      <span className="mt-1 flex items-center gap-2 px-3 text-[14px] text-ink-muted">
        <span className="size-2.5 rounded-full border border-hairline-strong" style={{ background: item.color }} />
        {item.colorName}
      </span>
    </button>
  )
}
