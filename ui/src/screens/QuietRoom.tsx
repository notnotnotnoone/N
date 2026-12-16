import { useState } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { ArrowRight, Plus } from 'lucide-react'
import { useStore } from '../lib/store'
import { FogVeil } from '../fog/FogVeil'
import { Contour } from '../components/Contour'
import { Garment } from '../components/Garment'
import { TasteNotePanel } from '../components/TasteNotePanel'
import { SunMark } from '../components/SunMark'
import { CATEGORIES, type Category } from '../mock/closet'

export function QuietRoom() {
  const { items, today, go, openItem } = useStore()
  const [filter, setFilter] = useState<Category | 'All'>('All')
  const shown = filter === 'All' ? items : items.filter((i) => i.category === filter)
  const todays = today?.items.map((id) => items.find((i) => i.id === id)).filter((i) => !!i)

  return (
    <div className="mx-auto max-w-[1360px] px-8 pb-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* No frame: the greeting sits straight on the drawn mountain. */}
        <section className="flex min-h-[400px] flex-col pt-14">
          <h1 className="voice max-w-[620px] text-[clamp(42px,4.8vw,66px)] leading-[1.02] tracking-[-0.028em] text-balance">
            Good morning. The room is ready.
          </h1>
          <Contour lines={3} seed={2} className="mt-5 !w-[300px]" />
          <p className="voice mt-4 max-w-[420px] text-[20px] leading-[1.35] tracking-[-0.005em] text-pretty text-ink-primary/80 italic">
            {today ? `You’re wearing “${today.title}”. I approve, quietly.` : 'You have sixteen minutes and no plan. I have one.'}
          </p>
          <button type="button" onClick={() => go('brief')} className="btn-ink mt-8 self-start px-6 py-3 text-[14px]">
            Start Daily Brief <ArrowRight className="btn-arrow size-4" strokeWidth={1.5} />
          </button>

          {today && todays && todays.length > 0 && (
            // What you chose this morning condenses onto its own small ticket.
            <FogVeil veiled={false} appear className="mt-6 self-start">
              <div className="sheet flex items-end gap-4 px-4 pt-2.5 pb-2.5">
                <div className="flex items-end gap-2.5">
                  {todays.map((item) => (
                    <button key={item.id} type="button" onClick={() => openItem(item.id)} aria-label={item.label} className="transition-transform duration-200 hover:-translate-y-0.5">
                      <Garment item={item} decorative className="h-[72px] w-16" />
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-1.5 pb-1.5">
                  <span className="label flex items-center gap-1.5 leading-none">
                    <SunMark className="size-3.5 text-ink-slate" /> Chosen today
                  </span>
                  <span className="voice text-[15.5px] leading-tight tracking-[-0.005em]">{today.title}</span>
                </div>
              </div>
            </FogVeil>
          )}
        </section>

        <TasteNotePanel />
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="voice text-[36px] leading-none tracking-[-0.018em]">
            Closet <span className="num ml-2 align-baseline text-[12.5px] text-ink-muted">{shown.length}</span>
          </h2>
          <div className="flex flex-wrap items-center gap-1">
            <LayoutGroup>
              {(['All', ...CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={filter === c}
                  onClick={() => setFilter(c)}
                  className={`relative px-3 py-2 text-[13px] transition-colors ${filter === c ? 'font-medium text-ink-slate' :'text-ink-muted hover:text-ink-primary'}`}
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
              <Plus className="size-4" strokeWidth={1.4} /> Add pieces
            </button>
          </div>
        </div>

        {/* One sheet of alabaster; each garment rests on its own contour. */}
        <ul className="sheet mt-4 grid grid-cols-[repeat(auto-fill,minmax(196px,1fr))] px-2.5 py-3.5">
          {shown.map((item, i) => (
            <li key={item.id}>
              <button type="button" onClick={() => openItem(item.id)} className="group block w-full px-3.5 pt-5 pb-4 text-left">
                <span className="block h-[176px]">
                  <Garment item={item} shadow decorative className="h-full w-full transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:-translate-y-2" />
                </span>
                <Contour seed={i} lines={2} className="mt-1 opacity-60 transition-opacity duration-200 group-hover:opacity-100" />
                <span className="voice mt-2 block text-[17px] leading-[1.2] tracking-[-0.005em]">{item.label}</span>
                <span className="mt-1 flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <span className="size-2.5 rounded-full border border-hairline-strong" style={{ background: item.color }} />
                  {item.colorName}
                </span>
                {/* The piece tells you one true thing about itself when you look closer. */}
                <span className="voice mt-1.5 block min-h-[18px] translate-y-0.5 text-[13.5px] leading-tight tracking-[-0.003em] text-ink-muted italic opacity-0 transition-[opacity,transform] duration-300 ease-[var(--ease-out-soft)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  {item.spec.vibe}
                </span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => go('intake')}
              className="grid h-full min-h-[264px] w-full place-items-center text-[13px] text-ink-muted transition-colors hover:text-ink-primary"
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
