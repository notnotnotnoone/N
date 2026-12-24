import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { useStore } from '../lib/store'
import { NEAREST } from '../components/DirectionRidges'
import { Paper } from '../components/Paper'
import { ThreadMessage } from '../components/ThreadMessage'
import { ThreadComposer } from '../components/ThreadComposer'
import type { LiveStep } from '../components/ToolSteps'
import { api, partsOf, type AssistantPart, type Brief, type ChatMessage, type Direction, type ErrorDetails, type TurnMeta } from '../lib/types'
import { postSse } from '../lib/sse'
import { cn } from '../lib/utils'

interface TurnEvent {
  type: string
  driver?: string
  model?: string
  text?: string
  fresh?: boolean
  tool?: string
  status?: 'start' | 'done'
  args?: unknown
  result?: unknown
  part?: AssistantPart
  brief?: Brief
  chat?: { date: string; messages: ChatMessage[] }
  meta?: TurnMeta
  error?: string
  details?: ErrorDetails
}

interface TurnError {
  message: string
  details?: ErrorDetails
}

function ErrorAlert({ err, className }: { err: TurnError; className?: string }) {
  const [open, setOpen] = useState(false)
  const d = err.details
  const hasDetails = !!(d && (d.driver || d.model || d.status !== undefined || d.raw))

  return (
    <div
      role="alert"
      className={cn('rounded-[3px] border border-[#c98e7f] bg-mist-peach/30 px-3 py-2 text-[14px] text-[#8c3f32]', className)}
    >
      <div className="flex items-start justify-between gap-3">
        <span>{err.message}</span>
        {hasDetails && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex shrink-0 items-center gap-1 font-mono text-[13px] text-[#8c3f32]/80 underline-offset-2 hover:underline"
          >
            <span>Details</span>
            <ChevronDown className={cn('size-3 transition-transform duration-150', open && 'rotate-180')} strokeWidth={1.5} />
          </button>
        )}
      </div>
      {open && d && (
        <div className="mt-2 space-y-1 border-t border-[#c98e7f]/40 pt-2 font-mono text-[13px] text-[#6d2f24]">
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {d.driver && <span>driver: {d.driver}</span>}
            {d.model && <span>model: {d.model}</span>}
            {d.status !== undefined && <span>status: {d.status}</span>}
          </div>
          {d.raw && (
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-[2px] bg-paper-ground/60 p-1.5 text-[12px]">
              {d.raw}
            </pre>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * The Daily Brief: a mountain-backdrop start screen (optional note about the
 * day) that opens into one continuous agentic thread. Narvis speaks in the sky,
 * the directions come up as the mountain's own ridges, and outfits stream in
 * one to a window on the paper hill below. Fresh thread every day.
 */
export function DailyBrief() {
  const { items, brief, setBrief, chat, setChat, refresh, go, briefLive, setBriefLive } = useStore()
  const [context, setContext] = useState('')
  const [startError, setStartError] = useState<TurnError | null>(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [streamParts, setStreamParts] = useState<AssistantPart[]>([])
  const [liveSteps, setLiveSteps] = useState<LiveStep[]>([])
  const [liveReasoning, setLiveReasoning] = useState('')
  const [streamMeta, setStreamMeta] = useState<{ driver?: string; model?: string }>({})
  const [turnMetaByIndex, setTurnMetaByIndex] = useState<Record<number, TurnMeta>>({})
  const [error, setError] = useState<TurnError | null>(null)
  const [queuedPick, setQueuedPick] = useState<Direction | null>(null)
  const queuedPickRef = useRef<Direction | null>(null)
  const sendingRef = useRef(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const stickRef = useRef(true)

  const live = briefLive || chat.length > 0

  /** Follow new words down, but never push the newest ridges or outfit up under the header. */
  const followTop = useCallback(() => {
    const el = scrollRef.current
    if (!el) return 0
    const bottom = el.scrollHeight - el.clientHeight
    const turn = el.querySelector('[data-latest]')
    const newest = [...(turn?.querySelectorAll('[data-anchor]') ?? [])].pop()
    if (!newest) return bottom
    const box = newest.getBoundingClientRect()
    const underHeader = el.scrollTop + box.top - 84
    // Ridges only need to clear the composer, so the sky stays in view above them.
    const clear = newest.tagName === 'UL' ? Math.max(0, el.scrollTop + box.bottom - el.clientHeight + 30) : bottom
    return Math.min(bottom, underHeader, clear)
  }, [])

  const scrollToBottom = useCallback(() => {
    scrollRef.current?.scrollTo({ top: followTop(), behavior: 'auto' })
  }, [followTop])

  useEffect(() => {
    if (!live || !stickRef.current) return
    const id = window.requestAnimationFrame(scrollToBottom)
    return () => window.cancelAnimationFrame(id)
  }, [chat, streamParts, liveSteps, liveReasoning, sending, live, scrollToBottom])

  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    stickRef.current = followTop() - el.scrollTop < 140
  }

  const runTurn = async (
    payload: { message?: string; directionId?: string; start?: boolean },
    optimisticUser?: string,
  ) => {
    if (sendingRef.current) return
    sendingRef.current = true
    const wasEmpty = chat.length === 0
    const isStart = !!payload.start && wasEmpty
    setStartError(null)
    setError(null)
    stickRef.current = true
    if (isStart) setBriefLive(true)
    if (optimisticUser) setChat((prev) => [...prev, { role: 'user', text: optimisticUser }])
    setSending(true)
    setStreamParts([])
    setLiveSteps([])
    setLiveReasoning('')
    setStreamMeta({})

    let failed = false
    try {
      await postSse<TurnEvent>('/api/brief/thread', payload, (event) => {
        if (event.type === 'meta') {
          setStreamMeta({ driver: event.driver, model: event.model })
        } else if (event.type === 'text' && event.text) {
          const delta = event.text
          const fresh = event.fresh === true
          setStreamParts((prev) => {
            const last = prev[prev.length - 1]
            if (!fresh && last && last.type === 'text') {
              return [...prev.slice(0, -1), { ...last, text: last.text + delta }]
            }
            return [...prev, { type: 'text', text: delta }]
          })
        } else if (event.type === 'reasoning' && event.text) {
          const delta = event.text
          const fresh = event.fresh === true
          setLiveReasoning((prev) => (fresh && prev ? `${prev}\n\n${delta}` : `${prev}${delta}`))
        } else if (event.type === 'tool' && event.tool) {
          const tool = event.tool
          setLiveSteps((prev) => {
            if (event.status === 'start') {
              return [...prev, { name: tool, status: 'running', args: event.args }]
            }
            const copy = [...prev]
            for (let k = copy.length - 1; k >= 0; k--) {
              if (copy[k].name === tool && copy[k].status === 'running') {
                copy[k] = { ...copy[k], status: 'done', result: event.result }
                break
              }
            }
            return copy
          })
        } else if (event.type === 'part' && event.part) {
          const part = event.part
          setStreamParts((prev) => [...prev, part])
        } else if (event.type === 'brief' && event.brief) {
          setBrief(event.brief)
        } else if (event.type === 'done') {
          if (event.chat) {
            setChat(event.chat.messages)
            if (event.meta) {
              const idx = event.chat.messages.length - 1
              if (idx >= 0) setTurnMetaByIndex((prev) => ({ ...prev, [idx]: event.meta! }))
            }
          }
          if (event.brief) setBrief(event.brief)
          setStreamParts([])
          setLiveSteps([])
          setLiveReasoning('')
          setStreamMeta({})
          setSending(false)
        } else if (event.type === 'error') {
          failed = true
          const errObj: TurnError = {
            message: event.error || 'Narvis could not answer.',
            details: event.details,
          }
          queuedPickRef.current = null
          setQueuedPick(null)
          setStartError(errObj)
          setError(errObj)
        }
      })
    } catch (err) {
      failed = true
      const message = (err as Error).message || 'Narvis could not answer.'
      const errObj: TurnError = { message, details: { raw: message } }
      queuedPickRef.current = null
      setQueuedPick(null)
      setStartError(errObj)
      setError(errObj)
    } finally {
      sendingRef.current = false
      setSending(false)
      setStreamParts([])
      setLiveSteps([])
      setLiveReasoning('')
      setStreamMeta({})
      if (failed) {
        await refresh()
        if (isStart) setBriefLive(false)
      }
    }
    const queued = queuedPickRef.current
    if (queued) {
      queuedPickRef.current = null
      setQueuedPick(null)
      launchPick(queued)
    }
  }

  const startBrief = () => {
    if (sending) return
    const text = context.trim()
    void runTurn({ message: text || undefined, start: true }, text || undefined)
  }

  const sendMessage = (text: string) => {
    const clean = text.trim()
    if (!clean || sending) return
    setDraft('')
    void runTurn({ message: clean }, clean)
  }

  const launchPick = (direction: Direction) => {
    setBrief((prev) =>
      prev
        ? {
            ...prev,
            directions: prev.directions.map((d) => (d.id === direction.id ? { ...d, picked: true } : d)),
          }
        : prev,
    )
    const message = `Let’s do “${direction.title}” — ${direction.line}`
    void runTurn({ message, directionId: direction.id }, message)
  }

  const pickDirection = (direction: Direction) => {
    // A card clicked while Narvis is still finishing the previous turn is
    // queued and runs as soon as that turn lands, so an early click is never lost.
    if (sendingRef.current) {
      queuedPickRef.current = direction
      setQueuedPick(direction)
      return
    }
    launchPick(direction)
  }

  const chooseOutfit = async (outfitId: string) => {
    const prev = brief
    if (!prev) return
    setError(null)
    setBrief({ ...prev, chosenOutfitId: prev.chosenOutfitId === outfitId ? null : outfitId })
    try {
      const { brief: next } = await api<{ brief: Brief }>('/api/brief/choose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outfitId }),
      })
      setBrief(next)
    } catch (err) {
      setBrief(prev)
      const message = (err as Error).message
      setError({ message, details: { raw: message } })
    }
  }

  if (!live) {
    return (
      <div className="mx-auto flex min-h-[calc(100svh-64px)] max-w-[1360px] flex-col px-4 pb-5 sm:px-8">
        <section className="pt-[clamp(20px,5svh,64px)]">
          <h1 className="voice text-[min(16vw,clamp(56px,12.8svh,136px))] leading-[0.9] tracking-[-0.04em]">
            Let’s get
            <br />
            you dressed.
          </h1>
          <p className="mt-5 max-w-[39.5em] text-[16px] leading-relaxed text-ink-primary/90">
            Tell me anything about the day — the weather, the plan, the trousers that are in the wash — or
            leave it blank and I’ll start rummaging through the closet. You can keep talking to me after;
            the whole thing is a conversation.
          </p>
        </section>

        <section className="mx-auto mt-auto w-full max-w-[860px] pt-10">
          {startError && <ErrorAlert err={startError} className="mb-3 !bg-paper-garment" />}
          {items.length === 0 ? (
            <div className="sheet flex flex-wrap items-center justify-between gap-4 px-7 py-6">
              <div>
                <p className="voice text-[26px] leading-snug">The closet is empty for now.</p>
                <p className="mt-1.5 text-[15px] text-ink-muted">
                  Add a few real pieces in Intake and I’ll have something to work with.
                </p>
              </div>
              <button type="button" onClick={() => go('intake')} className="btn-ink">
                Add pieces <ArrowRight className="size-4" strokeWidth={1.4} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-[30px] bg-[#fcf9f5] py-2.5 pr-2.5 pl-6 shadow-[0_18px_40px_-20px_rgba(63,60,90,0.5)] transition-shadow focus-within:ring-1 focus-within:ring-ink-slate/50 max-sm:flex-col max-sm:items-stretch max-sm:pt-4 max-sm:pl-2.5">
              <label htmlFor="brief-context" className="sr-only">
                Anything about today (optional)
              </label>
              <textarea
                id="brief-context"
                rows={1}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    startBrief()
                  }
                }}
                placeholder="What’s today like? (optional)"
                className="field-sizing-content max-h-[160px] min-h-[27px] flex-1 resize-none bg-transparent text-[18px] leading-[1.5] outline-none placeholder:text-ink-muted max-sm:px-4"
              />
              <button type="button" onClick={startBrief} disabled={sending} className="btn-ink justify-center !px-7 !py-3.5 !text-[16px]">
                Start Daily Brief <ArrowRight className="size-4" strokeWidth={1.4} />
              </button>
            </div>
          )}
        </section>
      </div>
    )
  }

  const said = chat[0]?.role === 'user' ? chat[0].text : ''
  const turns: ChatMessage[] = sending ? [...chat, { role: 'assistant', text: '', parts: streamParts }] : chat

  // The day opens in the sky: the first exchange, up to and including the ridges.
  // Everything after that is on the paper hill in front of them.
  const first = turns.findIndex((m) => m.role === 'assistant')
  const opening = first < 0 ? [] : partsOf(turns[first])
  const ridgesAt = opening.findIndex((p) => p.type === 'directions')
  const outfitAt = opening.findIndex((p) => p.type === 'outfit')
  const ridged = ridgesAt >= 0 && (outfitAt < 0 || ridgesAt < outfitAt)
  const cut = ridged ? ridgesAt + 1 : outfitAt >= 0 ? outfitAt : opening.length
  const head = first < 0 ? turns : turns.slice(0, first + 1)
  const rest = first < 0 ? [] : turns.slice(first + 1)
  const tail = opening.slice(cut)
  const grounded = tail.length > 0 || rest.length > 0

  const turn = (m: ChatMessage, i: number, extra?: { sky?: boolean; continued?: boolean }) => {
    const streaming = sending && i === turns.length - 1
    return (
      <ThreadMessage
        message={m}
        brief={brief}
        items={items}
        onPickDirection={pickDirection}
        onChooseOutfit={chooseOutfit}
        queuedDirectionId={queuedPick?.id}
        rise={briefLive}
        streaming={streaming}
        liveSteps={streaming ? liveSteps : undefined}
        liveReasoning={streaming ? liveReasoning : undefined}
        meta={streaming ? (streamMeta.driver || streamMeta.model ? streamMeta : undefined) : turnMetaByIndex[i]}
        {...extra}
      />
    )
  }
  const latest = (i: number) => (i === turns.length - 1 ? true : undefined)

  return (
    <>
      <div ref={scrollRef} onScroll={onScroll} className="under-header fixed inset-0 z-10 overflow-x-hidden overflow-y-auto">
        <div className="flex min-h-full flex-col">
          <ol className="space-y-5 pt-[100px]">
            {brief?.context && brief.context !== said ? (
              <li className="voice mx-auto max-w-[1360px] px-4 text-[19px] italic sm:px-8">{brief.context}</li>
            ) : null}
            {head.map((m, i) => (
              <li key={i} data-latest={latest(i)}>
                {turn(i === first ? { ...m, parts: opening.slice(0, cut) } : m, i, { sky: true })}
              </li>
            ))}
          </ol>
          {ridged && !grounded && <div aria-hidden className="flex-1" style={{ background: NEAREST }} />}
          {grounded && (
            <>
              {!ridged && <div aria-hidden className="h-[34svh] shrink-0" />}
              <Paper rise={briefLive} className="flex-1">
                <ol className="space-y-16 pt-4 pb-40">
                  {tail.length > 0 && (
                    <li data-latest={latest(first)}>
                      {turn({ ...turns[first], parts: tail }, first, { continued: true })}
                    </li>
                  )}
                  {rest.map((m, k) => (
                    <li key={first + 1 + k} data-latest={latest(first + 1 + k)}>
                      {turn(m, first + 1 + k)}
                    </li>
                  ))}
                </ol>
              </Paper>
            </>
          )}
        </div>
      </div>

      <div className={cn('pointer-events-none fixed inset-x-0 bottom-0 z-20 pt-12', grounded && 'bg-linear-to-t from-paper-garment from-55% to-transparent')}>
        <div className="pointer-events-auto mx-auto w-full max-w-[860px] px-4 pb-5">
          {error && <ErrorAlert err={error} className="mb-2 !bg-paper-garment" />}
          <ThreadComposer value={draft} onChange={setDraft} onSubmit={sendMessage} disabled={sending} />
        </div>
      </div>
    </>
  )
}
