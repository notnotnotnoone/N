import { useState } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { ArrowRight, Plus } from 'lucide-react'
import { useStore } from '../lib/store'
import { ContourHorizon } from '../fog/ContourHorizon'
import { Garment } from '../components/Garment'
import { TasteNotePanel } from '../components/TasteNotePanel'
import { CATEGORIES, type Category } from '../mock/closet'
import { WEATHER } from '../mock/narvis'

export function QuietRoom() {
  const { items, today, go, openItem } = useStore()
  const [filter, setFilter] = useState<Category | 'All'>('All')
  const shown = filter === 'All' ? items : items.filter((i) => i.category === filter)
  const todays = today?.items.map((id) => items.find((i) => i.id === id)).filter((i) => !!i)

  return (
    <div className="mx-auto max-w-[1360px] px-8 pb-16">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* The window: a painted morning, and the one thing to do. */}
        <section className="relative h-[400px] overflow-hidden border border-hairline">
          <ContourHorizon peak={0.72} className="absolute inset-0 h-full w-full" />
          <div className="relative max-w-[500px] p-10">
            <p className="num text-[11px] text-ink-slate">{WEATHER}</p>
            <h1 className="voice mt-3 text-[44px] leading-[1.08] tracking-[-0.01em] text-balance">
              Good morning. The room is ready.
            </h1>
            <p className="voice mt-3 max-w-[360px] text-[17px] leading-snug text-ink-primary/75 italic">
              {today ? `You’re wearing “${today.title}”. I approve, quietly.` : 'You have sixteen minutes and no plan. I have one.'}
            </p>
            <button type="button" onClick={() => go('brief')} className="btn-ink mt-7">
              Start Daily Brief <ArrowRight className="size-4" strokeWidth={1.4} />
            </button>
          </div>

          {todays && todays.length > 0 && (
            <div className="absolute right-5 bottom-5 flex items-end gap-1 border border-hairline bg-paper-garment px-3 pt-2 pb-3">
              {todays.map((item) => (
                <button key={item.id} type="button" onClick={() => openItem(item.id)} aria-label={item.label}>
                  <Garment item={item} decorative className="h-16 w-14" />
                </button>
              ))}
            </div>
          )}
        </section>

        <TasteNotePanel className="h-[400px]" />
      </div>

      <section className="mt-12">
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
                  className={`relative px-3 py-2 text-[12.5px] ${filter === c ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-primary'}`}
                >
                  {c}
                  {filter === c && (
                    <motion.span
                      layoutId="filter-mark"
                      transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
                      className="absolute right-3 bottom-0.5 left-3 h-px bg-ink-slate"
                    />
                  )}
                </button>
              ))}
            </LayoutGroup>
            <button type="button" onClick={() => go('intake')} className="btn-line ml-3">
              <Plus className="size-3.5" strokeWidth={1.4} /> Add pieces
            </button>
          </div>
        </div>

        {/* Cells draw their own right and bottom hairline, so a short last row stays clean. */}
        <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(196px,1fr))] border-t border-l border-hairline">
          {shown.map((item) => (
            <li key={item.id} className="border-r border-b border-hairline bg-paper-garment">
              <button type="button" onClick={() => openItem(item.id)} className="group block w-full px-4 pt-6 pb-4 text-left">
                <span className="block h-[172px]">
                  <Garment
                    item={item}
                    shadow
                    decorative
                    className="h-full w-full transition-transform duration-200 ease-out group-hover:-translate-y-1"
                  />
                </span>
                <span className="mt-4 block text-[13px] leading-snug">{item.label}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
                  <span className="size-2 rounded-full border border-hairline" style={{ background: item.color }} />
                  {item.colorName}
                </span>
              </button>
            </li>
          ))}
          <li className="border-r border-b border-hairline">
            <button
              type="button"
              onClick={() => go('intake')}
              className="grid h-full min-h-[246px] w-full place-items-center text-[12.5px] text-ink-muted transition-colors hover:bg-mist-peach/20 hover:text-ink-primary"
            >
              <span className="flex flex-col items-center gap-2">
                <Plus className="size-5" strokeWidth={1} />
                Add pieces
              </span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  )
}
