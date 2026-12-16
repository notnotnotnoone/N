import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Plus, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../lib/store'
import { FogVeil } from '../fog/FogVeil'
import { PixelFogInput } from '../fog/PixelFogInput'
import { InlineEdit } from '../components/InlineEdit'
import { Contour } from '../components/Contour'
import { OutfitCard } from '../components/OutfitCard'
import { FreeformCat } from '../components/FreeformCat'
import { api, type Brief, type Direction, type Item } from '../lib/types'
import { postSse } from '../lib/sse'

const SUGGESTIONS = [
  'I like number two but swap the jacket.',
  'Why does number one work?',
  'Swap the shoes in number two.',
]

export function DailyBrief() {
  const { items, brief, setBrief, chat, setChat, refresh, setGreeting } = useStore()
  const [mode, setMode] = useState<'plan' | 'outfits'>('plan')
  const [context, setContext] = useState(brief?.context ?? '')
  const [planning, setPlanning] = useState(false)
  const [building, setBuilding] = useState(false)
  const [arrived, setArrived] = useState(brief?.outfits.length ?? 0)
  const [chatDraft, setChatDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [streamText, setStreamText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const saveTimer = useRef<number | null>(null)

  useEffect(() => setGreeting(mode === 'plan'), [mode, setGreeting])

  const looks = brief?.outfits ?? []

  useEffect(() => {
    if (!building && arrived !== looks.length) setArrived(looks.length)
  }, [building, looks.length, arrived])

  const persist = useCallback((next: Brief, delay = 350) => {
    setBrief(next)
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      void api('/api/brief', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief: next }),
      }).catch((err) => setError((err as Error).message))
    }, delay)
  }, [setBrief])

  useEffect(() => () => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
  }, [])

  const plan = async (text: string) => {
    if (planning) return
    setPlanning(true)
    setError(null)
    try {
      const { brief: next } = await api<{ brief: Brief }>('/api/brief/directions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: text }),
      })
      setBrief(next)
      setContext(next.context)
      setArrived(0)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setPlanning(false)
    }
  }

  const askMore = async () => {
    if (!brief || planning) return
    setPlanning(true)
    setError(null)
    try {
      const { direction } = await api<{ direction: Direction }>('/api/brief/more', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: brief.context }),
      })
      persist({ ...brief, directions: [...brief.directions, direction] })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setPlanning(false)
    }
  }

  const editDirection = (id: string, patch: Partial<Direction>) => {
    if (!brief) return
    persist({ ...brief, directions: brief.directions.map((d) => (d.id === id ? { ...d, ...patch } : d)) })
  }

  const addDirection = () => {
    if (!brief) return
    persist({ ...brief, directions: [...brief.directions, { id: `own-${Date.now()}`, title: '', line: '' }] })
  }

  const deleteDirection = (id: string) => {
    if (!brief) return
    persist({ ...brief, directions: brief.directions.filter((d) => d.id !== id) })
  }

  const build = async () => {
    if (!brief || !brief.directions.length || building) return
    setBuilding(true)
    setError(null)
    setArrived(0)
    setMode('outfits')
    window.scrollTo(0, 0)
    const empty: Brief = { ...brief, outfits: [], chosenOutfitId: null }
    setBrief(empty)
    try {
      await postSse<{ type: string; brief?: Brief; error?: string; direction?: Direction }>('/api/brief/outfits', { context: brief.context }, (event) => {
        if (event.type === 'outfit' && event.brief) {
          setBrief(event.brief)
          setArrived(event.brief.outfits.length)
        } else if (event.type === 'done' && event.brief) {
          setBrief(event.brief)
          setArrived(event.brief.outfits.length)
        } else if (event.type === 'outfit_error') {
          setError(`“${event.direction?.title ?? 'A direction'}”: ${event.error || 'could not be built.'}`)
        } else if (event.type === 'error') {
          setError(event.error || 'Could not finish the outfits.')
        }
      })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBuilding(false)
    }
  }

  const choose = (outfitId: string) => {
    if (!brief) return
    persist({ ...brief, chosenOutfitId: brief.chosenOutfitId === outfitId ? null : outfitId }, 0)
  }

  const send = async (raw: string) => {
    const text = raw.trim()
    if (!text || sending) return
    setChatDraft('')
    setError(null)
    setSending(true)
    setStreamText('')
    setChat((prev) => [...prev, { role: 'user', text }])
    try {
      await postSse<{ type: string; text?: string; brief?: Brief; assistant?: string; chat?: { messages: typeof chat }; error?: string }>(
        '/api/chat',
        { message: text },
        (event) => {
          if (event.type === 'text' && event.text) setStreamText((prev) => prev + event.text)
          else if (event.type === 'brief_updated' && event.brief) setBrief(event.brief)
          else if (event.type === 'done' && event.chat) {
            setChat(event.chat.messages)
            setStreamText('')
          } else if (event.type === 'error') {
            setError(event.error || 'Narvis could not answer.')
            void refresh()
          }
        },
      )
    } catch (err) {
      setError((err as Error).message)
      void refresh()
    } finally {
      setSending(false)
      setStreamText('')
    }
  }

  const itemsFor = (ids: string[]): Item[] => ids.map((id) => items.find((i) => i.id === id)).filter((i): i is Item => !!i)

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

  if (mode === 'plan') {
    const directions = brief?.directions ?? []
    const hasBrief = !!brief
    return (
      <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1360px] flex-col px-8 pb-7">
        <section className="min-h-[calc(58vh-64px)] max-w-[600px] pt-[5vh]">
          <FogVeil veiled={planning} appear={false}>
            <h1 className="voice text-[clamp(30px,2.6vw,40px)] leading-[1.24] tracking-[-0.01em] text-balance">
              {brief?.greeting ?? 'Good morning. Tell me about today and I’ll lay out five directions.'}
            </h1>
          </FogVeil>
        </section>

        <FogVeil veiled={planning} className="mt-auto">
          {directions.length > 0 ? (
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-x-8 gap-y-5">
              {directions.map((d, i) => (
                <li key={d.id} className="group relative">
                  <Contour seed={i} lines={2} />
                  <button
                    type="button"
                    aria-label={`Delete direction ${i + 1}`}
                    onClick={() => deleteDirection(d.id)}
                    className="absolute top-4 right-0 p-1 text-ink-muted opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <X className="size-3.5" strokeWidth={1.4} />
                  </button>
                  <InlineEdit
                    label={`Direction ${i + 1} title`}
                    value={d.title}
                    placeholder="Name it"
                    autoFocus={d.id.startsWith('own-') && !d.title}
                    onChange={(title) => editDirection(d.id, { title })}
                    className="voice mt-2 pr-5 text-[22px] leading-tight"
                  />
                  <InlineEdit
                    label={`Direction ${i + 1} description`}
                    value={d.line}
                    placeholder="One line about the mood"
                    onChange={(line) => editDirection(d.id, { line })}
                    className="mt-1.5 text-[13px] leading-relaxed text-ink-primary/75"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="max-w-[520px]">
              <p className="voice text-[18px] leading-snug text-ink-primary/70 italic">
                {items.length === 0
                  ? 'Your closet is empty. Add a few pieces in Intake first, then come back.'
                  : 'Tell me the day — weather, plans, what’s dirty — and I’ll propose five directions from your real clothes.'}
              </p>
            </div>
          )}
        </FogVeil>

        {error && (
          <p role="alert" className="mt-4 rounded-[3px] border border-[#c98e7f] bg-mist-peach/30 px-3 py-2 text-[12.5px] text-[#8c3f32]">
            {error}
          </p>
        )}

        {hasBrief && (
          <div className="mt-4 flex justify-end gap-5 text-[12.5px]">
            <button type="button" onClick={addDirection} className="flex items-center gap-1.5 text-ink-slate hover:text-ink-primary">
              <Plus className="size-3.5" strokeWidth={1.4} /> Add your own
            </button>
            <button type="button" disabled={planning} onClick={() => void askMore()} className="text-ink-slate hover:text-ink-primary disabled:opacity-40">
              Ask for one more
            </button>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <PixelFogInput
            className="sheet min-w-[320px] flex-1"
            value={context}
            onChange={setContext}
            onSubmit={(text) => void plan(text)}
            thinking={planning}
            phrase="Raining, walking a lot, the black cargos are dirty."
            placeholder="Anything about today? Weather, plans, what’s in the wash."
          />
          <div className="flex items-center gap-3">
            {looks.length > 0 && (
              <button type="button" onClick={() => setMode('outfits')} className="btn-line">
                Back to outfits
              </button>
            )}
            {hasBrief ? (
              <button type="button" onClick={() => void build()} disabled={!directions.length || planning || building} className="btn-ink !px-7 !py-3.5">
                Build outfits <ArrowRight className="size-4" strokeWidth={1.4} />
              </button>
            ) : (
              <button type="button" onClick={() => void plan(context)} disabled={planning || items.length === 0} className="btn-ink !px-7 !py-3.5">
                Get directions <ArrowRight className="size-4" strokeWidth={1.4} />
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const total = Math.max(directionsCount(brief), looks.length)
  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] min-h-[680px] max-w-[1360px] flex-col px-8 pb-5">
      <div className="flex items-baseline justify-between gap-4 pb-3">
        <button type="button" onClick={() => setMode('plan')} className="flex items-center gap-1.5 text-[12.5px] text-ink-muted hover:text-ink-primary">
          <ArrowLeft className="size-3.5" strokeWidth={1.4} /> The plan
        </button>
        <h1 className="voice text-[18px] italic">
          {building || arrived < looks.length ? 'Coming out of the fog, one at a time.' : 'Today’s options.'}
        </h1>
        <div className="flex w-20 justify-end gap-1">
          {([['Earlier outfits', ChevronLeft, -1, more.earlier], ['Later outfits', ChevronRight, 1, more.later]] as const).map(([name, Icon, way, open]) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              disabled={!open}
              onClick={() => strip.current?.scrollBy({ left: way * (strip.current.clientWidth + 16), behavior: 'smooth' })}
              className="btn-line !p-1.5"
            >
              <Icon className="size-3.5" strokeWidth={1.4} />
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-2 rounded-[3px] border border-[#c98e7f] bg-mist-peach/30 px-3 py-2 text-[12.5px] text-[#8c3f32]">
          {error}
        </p>
      )}

      <div className="flex min-h-0 flex-1 gap-4">
        <ol ref={strip} onScroll={measure} className="@container flex min-h-0 min-w-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
          {Array.from({ length: total }).map((_, i) => {
            const look = looks[i]
            return (
              <li key={look?.id ?? `pending-${i}`} id={`plate-${i}`} className="h-full w-[calc((100cqw-1rem)/2)] shrink-0 snap-start @min-[880px]:w-[calc((100cqw-2rem)/3)]">
                {look && i < arrived ? (
                  <OutfitCard
                    index={i}
                    total={total}
                    outfit={look}
                    pieces={itemsFor(look.items)}
                    chosen={brief?.chosenOutfitId === look.id}
                    onChoose={() => choose(look.id)}
                    onAsk={() => setChatDraft(`Why does #${i + 1} work?`)}
                  />
                ) : (
                  <div className="num grid h-full place-items-center rounded-[3px] bg-paper-garment/65 text-[11px] text-ink-muted">
                    {String(i + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
                  </div>
                )}
              </li>
            )
          })}
        </ol>

        <FreeformCat
          className="mb-2 w-[320px] shrink-0"
          messages={chat}
          chips={SUGGESTIONS}
          thinking={sending}
          streamingText={streamText}
          draft={chatDraft}
          onDraft={setChatDraft}
          onSend={(text) => void send(text)}
        />
      </div>
    </div>
  )
}

function directionsCount(brief: Brief | null): number {
  return brief?.directions.length ?? 0
}
