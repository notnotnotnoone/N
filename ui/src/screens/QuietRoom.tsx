import { useState } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { ArrowRight, Plus } from 'lucide-react'
import { useStore } from '../lib/store'
import { Contour } from '../components/Contour'
import { ItemPhoto } from '../components/ItemPhoto'
import { TasteNotePanel } from '../components/TasteNotePanel'
import { CATEGORIES, type Category } from '../lib/types'

export function QuietRoom() {
  const { items, brief, go, openItem, refresh } = useStore()
  const [filter, setFilter] = useState<Category | 'All'>('All')
  const shown = filter === 'All' ? items : items.filter((i) => i.category === filter)
  const chosen = brief?.outfits.find((o) => o.id === brief.chosenOutfitId)
  const todays = chosen?.items.map((id) => items.find((i) => i.id === id)).filter((i) => !!i) ?? []

  return (
    <div className="mx-auto max-w-[1360px] px-8 pb-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* No frame: the greeting sits straight on the drawn mountain. */}
        <section className="flex min-h-[380px] flex-col pt-14">
          <h1 className="voice max-w-[520px] text-[48px] leading-[1.08] tracking-[-0.015em] text-balance">
            Good morning. The room is ready.
          </h1>
          <Contour lines={3} seed={2} className="mt-4 !w-[260px]" />
          <p className="voice mt-3 max-w-[400px] text-[18px] leading-snug text-ink-primary/75 italic">
            {items.length === 0
              ? 'The closet is empty for now. Add a few real pieces and I will have something to work with.'
              : chosen
                ? `You’re wearing “${chosen.title}”. I approve, quietly.`
                : 'Tell me about today and I’ll lay out the options.'}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => go('brief')} className="btn-ink self-start">
              Start Daily Brief <ArrowRight className="size-4" strokeWidth={1.4} />
            </button>
            {items.length === 0 && (
              <button type="button" onClick={() => go('intake')} className="btn-line">
                Add pieces
              </button>
            )}
          </div>

          {todays.length > 0 && (
            <div className="sheet mt-6 flex items-end gap-2 self-start px-4 pt-2 pb-2">
              {todays.map((item) => (
                <button key={item.id} type="button" onClick={() => openItem(item.id)} aria-label={item.label} className="h-16 w-14">
                  <ItemPhoto item={item} />
                </button>
              ))}
            </div>
          )}
        </section>

        <TasteNotePanel className="h-[380px]" />
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="voice text-[30px] leading-none">
            Closet <span className="num ml-1 align-middle text-[12px] text-ink-muted">{shown.length}</span>
          </h2>
          <div className="flex flex-wrap items-center gap-1">
            <LayoutGroup>
              {(['All', ...CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={filter === c}
                  onClick={() => setFilter(c)}
                  className={`relative px-3 py-2 text-[12.5px] ${filter === c ? 'font-medium text-ink-slate' : 'text-ink-muted hover:text-ink-primary'}`}
                >
                  {c}
                  {filter === c && (
                    <motion.span layoutId="filter-mark" transition={{ type: 'spring', duration: 0.3, bounce: 0 }} className="absolute right-2 -bottom-0.5 left-2">
                      <Contour lines={2} seed={3} />
                    </motion.span>
                  )}
                </button>
              ))}
            </LayoutGroup>
            <button type="button" onClick={() => go('intake')} className="btn-line ml-3 bg-paper-garment">
              <Plus className="size-3.5" strokeWidth={1.4} /> Add pieces
            </button>
            <button type="button" onClick={() => void refresh()} className="btn-line bg-paper-garment">
              Refresh
            </button>
          </div>
        </div>

        {/* One sheet of alabaster; each garment rests on its own contour. */}
        {shown.length === 0 ? (
          <div className="sheet mt-4 grid min-h-[240px] place-items-center px-6 py-10 text-center">
            <div>
              <p className="voice text-[22px] text-ink-primary/80">Nothing here yet.</p>
              <p className="mt-2 text-[13px] text-ink-muted">Add real clothes in Intake. I’ll clean them up, describe them, and you approve what goes in.</p>
              <button type="button" onClick={() => go('intake')} className="btn-line mt-4 bg-paper-garment">
                <Plus className="size-3.5" strokeWidth={1.4} /> Add pieces
              </button>
            </div>
          </div>
        ) : (
          <ul className="sheet mt-4 grid grid-cols-[repeat(auto-fill,minmax(196px,1fr))] px-2 py-3">
            {shown.map((item, i) => (
              <li key={item.id}>
                <button type="button" onClick={() => openItem(item.id)} className="group block w-full px-3 pt-5 pb-4 text-left">
                  <span className="block h-[172px] p-1">
                    <ItemPhoto item={item} className="transition-transform duration-200 ease-out group-hover:-translate-y-1.5" />
                  </span>
                  <Contour seed={i} lines={2} className="mt-1 transition-opacity group-hover:opacity-100" />
                  <span className="mt-1.5 block text-[13px] leading-snug">{item.label}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
                    <span className="size-2 rounded-full border border-hairline" style={{ background: item.color }} />
                    {item.colorName}
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => go('intake')}
                className="grid h-full min-h-[246px] w-full place-items-center text-[12.5px] text-ink-muted hover:text-ink-primary"
              >
                <span className="flex flex-col items-center gap-2">
                  <Plus className="size-5" strokeWidth={1} />
                  Add pieces
                </span>
              </button>
            </li>
          </ul>
        )}
      </section>
    </div>
  )
}
