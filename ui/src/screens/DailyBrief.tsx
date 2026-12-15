import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Plus, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { ContourHorizon } from '../fog/ContourHorizon'
import { FogVeil } from '../fog/FogVeil'
import { PixelFogInput } from '../fog/PixelFogInput'
import { useFogSwap } from '../fog/useFogSwap'
import { InlineEdit } from '../components/InlineEdit'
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
  WEATHER,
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

export function DailyBrief() {
  const { items, setTasteNote } = useStore()
  const [mode, setMode] = useState<'plan' | 'outfits'>('plan')

  // Mode 1
  const [plan, setPlan] = useState({ round: 0, greeting: GREETING, directions: directionsFor(PLAN_A) })
  const [context, setContext] = useState('')
  const [planning, setPlanning] = useState(false)

  // Mode 2
  const [looks, setLooks] = useState<Look[]>([])
  const [arrived, setArrived] = useState(0)
  const [messages, setMessages] = useState<Message[]>([OPENING])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const [talk, setTalk] = useState<{ score: number; title: string; answers: string[] } | null>(null)
  const [chips, setChips] = useState(CAT_CHIPS)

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
  const answer = (work: () => string) => {
    setThinking(true)
    window.setTimeout(() => {
      const text = work()
      setThinking(false)
      setMessages((m) => [...m, { mine: false, text }])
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
    answer(() => {
      const action = reply.action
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
    })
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
      <div className="mx-auto max-w-[1360px] px-8 pb-10">
        <section className="relative h-[330px] overflow-hidden border border-hairline">
          <ContourHorizon peak={0.76} className="absolute inset-x-0 top-0 h-[400px] w-full" />
          <div className="relative max-w-[640px] px-10 py-9">
            <p className="num text-[11px] text-ink-slate">{WEATHER}</p>
            <FogVeil veiled={rebuilding} className="mt-3">
              <h1 className="voice text-[32px] leading-[1.22] text-balance">{shownPlan.greeting}</h1>
            </FogVeil>
          </div>
        </section>

        <div className="mt-7 flex items-baseline justify-between gap-4">
          <h2 className="label">
            Directions <span className="num ml-1 text-[11px]">{shownPlan.directions.length}</span>
          </h2>
          <div className="flex gap-5 text-[12.5px]">
            <button type="button" onClick={() => addDirection()} className="flex items-center gap-1.5 text-ink-slate hover:text-ink-primary">
              <Plus className="size-3.5" strokeWidth={1.4} /> Add your own
            </button>
            <button
              type="button"
              disabled={!spare}
              onClick={() => addDirection(spare)}
              className="text-ink-slate hover:text-ink-primary disabled:opacity-30"
            >
              Ask for one more
            </button>
          </div>
        </div>

        <FogVeil veiled={rebuilding} className="mt-3">
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(232px,1fr))] border-t border-l border-hairline">
            {shownPlan.directions.map((d, i) => (
              <li key={d.id} className="group flex min-h-[150px] flex-col border-r border-b border-hairline bg-paper-garment p-4">
                <div className="flex items-center justify-between">
                  <span className="num text-[10.5px] text-ink-muted">{String(i + 1).padStart(2, '0')}</span>
                  <button
                    type="button"
                    aria-label={`Delete direction ${i + 1}`}
                    onClick={() => setPlan((p) => ({ ...p, directions: p.directions.filter((x) => x.id !== d.id) }))}
                    className="text-ink-muted opacity-40 group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <X className="size-3.5" strokeWidth={1.4} />
                  </button>
                </div>
                <InlineEdit
                  label={`Direction ${i + 1} title`}
                  value={d.title}
                  placeholder="Name it"
                  autoFocus={d.id.startsWith('own-') && !d.title}
                  onChange={(title) => editDirection(d.id, { title })}
                  className="voice mt-2 text-[21px] leading-tight"
                />
                <InlineEdit
                  label={`Direction ${i + 1} description`}
                  value={d.line}
                  placeholder="One line about the mood"
                  onChange={(line) => editDirection(d.id, { line })}
                  className="mt-2 text-[12.5px] leading-relaxed text-ink-muted"
                />
              </li>
            ))}
          </ul>
        </FogVeil>

        <div className="mt-6 flex flex-wrap items-end gap-4">
          <PixelFogInput
            className="min-w-[320px] flex-1"
            value={context}
            onChange={setContext}
            onSubmit={replan}
            thinking={planning}
            phrase={CONTEXT_PHRASE}
            placeholder="Anything about today? Weather, plans, what’s in the wash."
          />
          <div className="flex items-center gap-3">
            {looks.length > 0 && (
              <button type="button" onClick={() => setMode('outfits')} className="btn-line">
                Back to outfits
              </button>
            )}
            <button type="button" onClick={build} disabled={!plan.directions.length || rebuilding} className="btn-ink !px-7 !py-3.5">
              Build outfits <ArrowRight className="size-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] min-h-[680px] max-w-[1600px] flex-col px-8 pb-5">
      <div className="flex items-baseline justify-between gap-4 pb-3">
        <button type="button" onClick={() => setMode('plan')} className="flex items-center gap-1.5 text-[12.5px] text-ink-muted hover:text-ink-primary">
          <ArrowLeft className="size-3.5" strokeWidth={1.4} /> The plan
        </button>
        <h1 className="voice text-[18px] italic">
          {arrived < looks.length ? 'Coming out of the fog, one at a time.' : 'Today’s options. Rate them honestly; I will.'}
        </h1>
        <p className="num text-[11px] text-ink-muted">{WEATHER}</p>
      </div>

      <div className="flex min-h-0 flex-1 gap-4">
        <ol className="flex min-h-0 min-w-0 flex-1 snap-x snap-proximity gap-4 overflow-x-auto pb-2">
          {looks.map((look, i) => (
            <li key={look.key} id={`plate-${i}`} className="h-full w-[320px] shrink-0 snap-start">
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
                <div className="num grid h-full place-items-center border border-dashed border-hairline text-[11px] text-ink-muted">
                  {String(i + 1).padStart(2, '0')}/{String(looks.length).padStart(2, '0')}
                </div>
              )}
            </li>
          ))}
        </ol>

        <FreeformCat
          className="w-[320px] shrink-0 xl:w-[340px]"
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
