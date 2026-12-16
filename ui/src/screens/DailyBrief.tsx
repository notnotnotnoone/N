import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Plus, Undo2, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../lib/store'
import { FogVeil } from '../fog/FogVeil'
import { PixelFogInput } from '../fog/PixelFogInput'
import { useFogSwap } from '../fog/useFogSwap'
import { InlineEdit } from '../components/InlineEdit'
import { Contour } from '../components/Contour'
import { OutfitCard, type CardView } from '../components/OutfitCard'
import { FreeformCat, type Message } from '../components/FreeformCat'
import type { Item } from '../mock/closet'
import {
  ALL_OUTFITS,
  CAT_CHIPS,
  CONTEXT_PHRASE,
  GREETING,
  PLAN_A,
  PLAN_RAIN,
  catReply,
  directionsFor,
  interview,
  type Direction,
  type Outfit,
} from '../mock/narvis'

interface Look {
  key: string
  outfit: Outfit
  pieces: string[]
  view: CardView
}

const RAINY = /rain|wet|drizzle|walk|dirty|cargo|cold|puddle/i
const OPENING: Message = { mine: false, text: 'Point at one by number. Complain freely.' }
const plate = (n: number) => String(n).padStart(2, '0')

export function DailyBrief() {
  const { items, setTasteNote, setGreeting, setRainy } = useStore()
  const [mode, setMode] = useState<'plan' | 'outfits'>('plan')

  useEffect(() => setGreeting(mode === 'plan'), [mode, setGreeting])

  // Mode 1
  const [plan, setPlan] = useState({ round: 0, greeting: GREETING, directions: directionsFor(PLAN_A) })
  const [context, setContext] = useState('')
  const [planning, setPlanning] = useState(false)
  const [removedDirection, setRemovedDirection] = useState<{ direction: Direction; index: number } | null>(null)
  const undoDirectionTimer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (undoDirectionTimer.current) window.clearTimeout(undoDirectionTimer.current)
    },
    [],
  )

  // Mode 2
  const [looks, setLooks] = useState<Look[]>([])
  const [arrived, setArrived] = useState(0)
  const [messages, setMessages] = useState<Message[]>([OPENING])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const [talk, setTalk] = useState<{ score: number; title: string; answers: string[] } | null>(null)
  const [chips, setChips] = useState(CAT_CHIPS)

  // Which way the outfit strip can still go, so an arrow never does nothing.
  const strip = useRef<HTMLOListElement>(null)
  const [more, setMore] = useState({ earlier: false, later: false })
  const measure = useCallback(() => {
    const el = strip.current
    if (!el) return
    const earlier = el.scrollLeft > 4
    const later = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    setMore((m) => (m.earlier === earlier && m.later === later ? m : { earlier, later }))
  }, [])
  useEffect(() => {
    const el = strip.current
    if (!el) return
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [mode, looks.length, measure])

  // Outfits stream in one at a time.
  useEffect(() => {
    if (mode !== 'outfits' || arrived >= looks.length) return
    const id = window.setTimeout(() => setArrived((n) => n + 1), arrived === 0 ? 150 : 850)
    return () => window.clearTimeout(id)
  }, [mode, arrived, looks.length])

  const [shownPlan, rebuilding] = useFogSwap(plan, String(plan.round), 620)

  const replan = (text: string) => {
    setContext('')
    setPlanning(true)
    const rainy = RAINY.test(text)
    setRainy(rainy)
    setRemovedDirection(null)
    setPlan((p) => ({
      round: p.round + 1,
      greeting: rainy
        ? 'Weather and wash noted. No cargos, and leather where it’s wet. Five again.'
        : 'Noted. I’ve rebuilt them around that. If they look suspiciously similar, it is because you own sixteen things.',
      directions: directionsFor(rainy ? PLAN_RAIN : [...PLAN_A].reverse()),
    }))
    window.setTimeout(() => setPlanning(false), 900)
  }

  const editDirection = (id: string, patch: Partial<Direction>) =>
    setPlan((p) => ({ ...p, directions: p.directions.map((d) => (d.id === id ? { ...d, ...patch } : d)) }))

  const addDirection = (seed?: Direction) =>
    setPlan((p) => ({
      ...p,
      directions: [...p.directions, seed ?? { id: `own-${Date.now()}`, title: '', line: '', outfit: PLAN_RAIN[p.directions.length % PLAN_RAIN.length].id }],
    }))

  const removeDirection = (id: string) => {
    const index = plan.directions.findIndex((d) => d.id === id)
    if (index < 0) return
    const direction = plan.directions[index]
    setPlan((p) => ({ ...p, directions: p.directions.filter((d) => d.id !== id) }))
    setRemovedDirection({ direction, index })
    if (undoDirectionTimer.current) window.clearTimeout(undoDirectionTimer.current)
    undoDirectionTimer.current = window.setTimeout(() => setRemovedDirection(null), 7000)
  }

  const restoreDirection = () => {
    if (!removedDirection) return
    const { direction, index } = removedDirection
    setPlan((p) => {
      if (p.directions.some((d) => d.id === direction.id)) return p
      const next = [...p.directions]
      next.splice(Math.min(index, next.length), 0, direction)
      return { ...p, directions: next }
    })
    setRemovedDirection(null)
    if (undoDirectionTimer.current) window.clearTimeout(undoDirectionTimer.current)
  }

  const spare = directionsFor([...PLAN_A, ...PLAN_RAIN]).find((d) => !plan.directions.some((x) => x.id === d.id))

  const build = () => {
    setLooks(
      plan.directions.map((d) => {
        const base = ALL_OUTFITS.find((o) => o.id === d.outfit) ?? PLAN_A[0]
        return { key: `${d.id}-${plan.round}`, outfit: { ...base, title: d.title || 'Your direction' }, pieces: base.items, view: 'pieces' as const }
      }),
    )
    setArrived(0)
    setMessages([OPENING])
    setTalk(null)
    setChips(CAT_CHIPS)
    setMode('outfits')
    window.scrollTo(0, 0)
  }

  const itemsFor = (ids: string[]) => ids.map((id) => items.find((i) => i.id === id)).filter((i): i is Item => !!i)
  const setView = (index: number, view: CardView) => setLooks((all) => all.map((l, i) => (i === index ? { ...l, view } : l)))
  const show = (index: number) =>
    document.getElementById(`plate-${index}`)?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' })

  /** Narvis takes a beat, then answers and acts. */
  const answer = (work: () => string, acted?: string) => {
    setThinking(true)
    window.setTimeout(() => {
      const text = work()
      setThinking(false)
      setMessages((m) => [...m, { mine: false, text, ...(acted ? { acted } : {}) }])
    }, 750)
  }

  const send = (text: string) => {
    if (thinking) return
    setDraft('')
    setMessages((m) => [...m, { mine: true, text }])

    if (talk) {
      const answers = [...talk.answers, text]
      const turn = interview(talk.score, talk.title, answers)
      setChips('chips' in turn ? turn.chips : CAT_CHIPS)
      setTalk('chips' in turn ? { ...talk, answers } : null)
      answer(() => {
        if (!('chips' in turn) && turn.rule) {
          const rule = turn.rule
          setTasteNote((note) => [...note, rule])
        }
        return turn.text
      })
      return
    }

    const reply = catReply(
      text,
      looks.map((l) => ({ outfit: l.outfit, items: itemsFor(l.pieces) })),
      items,
    )
    const action = reply.action
    const receipt =
      action?.type === 'swap'
        ? `Swapped: ${itemsFor([action.to])[0]?.label.toLowerCase() ?? 'another piece'} in #${action.index + 1}`
        : action?.type === 'tryOn'
          ? `Pulled #${action.index + 1} on you`
          : action?.type === 'note'
            ? 'Added to your Taste Note'
            : undefined
    answer(() => {
      if (action?.type === 'swap') {
        show(action.index)
        const [was, now] = itemsFor([action.from, action.to]).map((i) => i.label.toLowerCase())
        setLooks((all) =>
          all.map((l, i) =>
            i === action.index
              ? {
                  ...l,
                  view: 'pieces',
                  pieces: l.pieces.map((p) => (p === action.from ? action.to : p)),
                  // The old reasoning no longer applies, so say so instead of keeping it.
                  outfit: { ...l.outfit, note: `Your swap: ${now} in, ${was} out. My case was built on the ${was}, so judge this one on the mirror.` },
                }
              : l,
          ),
        )
      }
      if (action?.type === 'tryOn') {
        show(action.index)
        setView(action.index, 'on')
      }
      if (action?.type === 'note') setTasteNote((note) => [...note, action.line])
      return reply.text
    }, receipt)
  }

  const startTalk = (score: number, title: string) => {
    const turn = interview(score, title, [])
    if (!('chips' in turn)) return
    setTalk({ score, title, answers: [] })
    setChips(turn.chips)
    setMessages((m) => [...m, { mine: false, text: turn.text }])
  }

  if (mode === 'plan') {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1360px] flex-col px-8 pb-7">
        {/* The sky belongs to the greeting; nothing else goes up here. */}
        <section className="min-h-[calc(58vh-64px)] max-w-[660px] pt-[5vh]">
          <FogVeil veiled={rebuilding}>
            <h1 className="voice text-[clamp(32px,3.3vw,50px)] leading-[1.14] tracking-[-0.022em] text-balance">{shownPlan.greeting}</h1>
          </FogVeil>
        </section>

        {/* The plan sits on the pale water, unboxed. */}
        <div className="plan-wash relative mt-auto">
          <FogVeil veiled={rebuilding}>
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-x-8 gap-y-6">
              {shownPlan.directions.map((d, i) => {
                const palette = itemsFor(ALL_OUTFITS.find((o) => o.id === d.outfit)?.items ?? [])
                return (
                  <li key={d.id} className="group relative">
                    {/* The plate numbers are the ones Freeform Cat points at. */}
                    <span className="num block text-[11px] leading-none text-ink-slate/85">{plate(i + 1)}</span>
                    <Contour seed={i} lines={2} className="mt-2" />
                    <button
                      type="button"
                      aria-label={`Delete direction ${i + 1}`}
                      onClick={() => removeDirection(d.id)}
                      className="absolute top-0 right-0 p-1 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <X className="size-3.5" strokeWidth={1.4} />
                    </button>
                    <InlineEdit
                      label={`Direction ${i + 1} title`}
                      value={d.title}
                      placeholder="Name it"
                      autoFocus={d.id.startsWith('own-') && !d.title}
                      onChange={(title) => editDirection(d.id, { title })}
                      className="voice mt-2.5 w-full pr-6 text-[25px] leading-[1.12] tracking-[-0.014em]"
                    />
                    <InlineEdit
                      label={`Direction ${i + 1} description`}
                      value={d.line}
                      placeholder="One line about the mood"
                      onChange={(line) => editDirection(d.id, { line })}
                      className="mt-2 w-full text-[14px] leading-[1.5] text-pretty text-ink-primary/80"
                    />
                    {/* A short thread of the real garments this direction means. */}
                    <span
                      className="colour-thread mt-3"
                      role="img"
                      aria-label={`Colours: ${palette.map((piece) => piece.colorName).join(', ')}`}
                      title={palette.map((piece) => piece.colorName).join(' · ')}
                    >
                      {palette.map((piece) => (
                        <span key={piece.id} style={{ background: piece.color }} />
                      ))}
                    </span>
                  </li>
                )
              })}
            </ul>
          </FogVeil>

          <div className="mt-5 flex min-h-[22px] items-center justify-end gap-6 text-[13px]">
            {removedDirection && (
              <span role="status" className="flip-in mr-auto flex items-center gap-2 text-ink-muted">
                Direction removed.
                <button
                  type="button"
                  onClick={restoreDirection}
                  className="inline-flex items-center gap-1 font-medium text-ink-slate transition-colors hover:text-ink-primary"
                >
                  <Undo2 className="size-3.5" strokeWidth={1.4} /> Put it back
                </button>
              </span>
            )}
            <button type="button" onClick={() => addDirection()} className="flex items-center gap-1.5 text-ink-slate transition-colors hover:text-ink-primary">
              <Plus className="size-4" strokeWidth={1.4} /> Add your own
            </button>
            <button type="button" disabled={!spare} onClick={() => addDirection(spare)} className="text-ink-slate transition-colors hover:text-ink-primary disabled:opacity-35">
              Ask for one more
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <PixelFogInput
              className="sheet min-w-[320px] flex-1"
              value={context}
              onChange={setContext}
              onSubmit={replan}
              thinking={planning}
              phrase={CONTEXT_PHRASE}
              placeholder="Anything about today? Weather, plans, what’s in the wash."
            />
            <div className="flex items-center gap-3">
              {looks.length > 0 && (
                <button type="button" onClick={() => setMode('outfits')} className="btn-line py-3">
                  Back to outfits
                </button>
              )}
              <button type="button" onClick={build} disabled={!plan.directions.length || rebuilding} className="btn-ink px-8 py-4 text-[14px]">
                Build outfits <ArrowRight className="btn-arrow size-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] min-h-[680px] max-w-[1360px] flex-col px-8 pb-5">
      <div className="flex items-baseline justify-between gap-4 pb-3">
        <button type="button" onClick={() => setMode('plan')} className="flex items-center gap-1.5 text-[13px] text-ink-muted transition-colors hover:text-ink-primary">
          <ArrowLeft className="size-3.5" strokeWidth={1.4} /> The plan
        </button>
        <h1 className="voice text-[21px] leading-tight tracking-[-0.01em] italic">
          {arrived < looks.length ? 'Coming out of the fog, one at a time.' : 'Today’s options. Rate them honestly; I will.'}
        </h1>
        {/* Only whole cards show, so say plainly that there are more. */}
        <div className="flex w-24 justify-end gap-1.5">
          {([['Earlier outfits', ChevronLeft, -1, more.earlier], ['Later outfits', ChevronRight, 1, more.later]] as const).map(([name, Icon, way, open]) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              disabled={!open}
              onClick={() => strip.current?.scrollBy({ left: way * (strip.current.clientWidth + 16), behavior: 'smooth' })}
              className="btn-line !p-2"
            >
              <Icon className="size-4" strokeWidth={1.4} />
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-4">
        {/* The negative margin and top padding give a chosen card room to lift without clipping. */}
        <ol ref={strip} onScroll={measure} className="-mt-2 flex min-h-0 min-w-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto pt-2 pb-2 @container">
          {looks.map((look, i) => (
            <li key={look.key} id={`plate-${i}`} className="h-full w-[calc((100cqw-1rem)/2)] shrink-0 snap-start @min-[880px]:w-[calc((100cqw-2rem)/3)]">
              {i < arrived ? (
                <OutfitCard
                  index={i}
                  total={looks.length}
                  outfit={look.outfit}
                  pieces={itemsFor(look.pieces)}
                  view={look.view}
                  onView={(v) => setView(i, v)}
                  onAsk={() => setDraft(`Why does #${i + 1} work?`)}
                  onTalk={(score) => startTalk(score, look.outfit.title)}
                />
              ) : (
                <FormingCard index={i} total={looks.length} look={look} items={itemsFor(look.pieces)} />
              )}
            </li>
          ))}
        </ol>

        <FreeformCat
          className="mb-2 w-[340px] shrink-0"
          messages={messages}
          chips={chips}
          thinking={thinking}
          draft={draft}
          onDraft={setDraft}
          onSend={send}
        />
      </div>
    </div>
  )
}

/** A card on its way out of the fog: real title, real colours, no invented spinner. */
function FormingCard({ index, total, look, items }: { index: number; total: number; look: Look; items: Item[] }) {
  return (
    <article aria-busy="true" aria-label={`Outfit ${index + 1} forming: ${look.outfit.title}`} className="sheet flex h-full flex-col bg-paper-garment/70">
      <header className="flex items-start gap-3 px-5 pt-4">
        <span className="num pt-[5px] text-[11px] leading-none text-ink-slate/60">
          {plate(index + 1)}/{plate(total)}
        </span>
        <h3 className="voice flex-1 text-[22px] leading-[1.12] tracking-[-0.012em] text-ink-primary/55">{look.outfit.title}</h3>
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <span className="colour-thread w-24" aria-hidden>
          {items.map((item) => (
            <span key={item.id} style={{ background: item.color }} />
          ))}
        </span>
        <p className="voice text-[17px] leading-snug tracking-[-0.005em] text-ink-muted italic">
          Coming out of the fog
          <span className="ml-1 inline-flex items-center" aria-hidden>
            <span className="forming-dot" />
            <span className="forming-dot" />
            <span className="forming-dot" />
          </span>
        </p>
      </div>

      <div className="px-5 pb-4" aria-hidden>
        <Contour seed={index + 2} lines={3} />
      </div>
    </article>
  )
}
