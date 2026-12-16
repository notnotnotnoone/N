import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { useStore } from '../lib/store'
import { Contour } from '../components/Contour'
import { ThreadMessage } from '../components/ThreadMessage'
import { ThreadComposer } from '../components/ThreadComposer'
import type { LiveStep } from '../components/ToolSteps'
import { api, type AssistantPart, type Brief, type ChatMessage, type Direction, type ErrorDetails, type TurnMeta } from '../lib/types'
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
      className={cn('rounded-[3px] border border-[#c98e7f] bg-mist-peach/30 px-3 py-2 text-[12.5px] text-[#8c3f32]', className)}
    >
      <div className="flex items-start justify-between gap-3">
        <span>{err.message}</span>
        {hasDetails && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#8c3f32]/80 underline-offset-2 hover:underline"
          >
            <span>Details</span>
            <ChevronDown className={cn('size-3 transition-transform duration-150', open && 'rotate-180')} strokeWidth={1.5} />
          </button>
        )}
      </div>
      {open && d && (
        <div className="mt-2 space-y-1 border-t border-[#c98e7f]/40 pt-2 font-mono text-[11px] text-[#6d2f24]">
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            {d.driver && <span>driver: {d.driver}</span>}
            {d.model && <span>model: {d.model}</span>}
            {d.status !== undefined && <span>status: {d.status}</span>}
          </div>
          {d.raw && (
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-[2px] bg-paper-ground/60 p-1.5 text-[10.5px]">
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
 * day) that opens into one continuous agentic thread. Narvis writes prose,
 * puts five clickable directions on screen and streams outfit cards inline as
 * they are built. Fresh thread every day.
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

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'auto' })
  }, [])

  useEffect(() => {
    if (!live || !stickRef.current) return
    const id = window.requestAnimationFrame(scrollToBottom)
    return () => window.cancelAnimationFrame(id)
  }, [chat, streamParts, liveSteps, liveReasoning, sending, live, scrollToBottom])

  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140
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
      <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1360px] flex-col px-8 pb-14">
        <section className="max-w-[620px] pt-[8vh]">
          <p className="voice text-[15px] text-ink-primary/60 italic">Daily Brief</p>
          <h1 className="voice mt-3 text-[clamp(38px,4.4vw,58px)] leading-[1.06] tracking-[-0.02em] text-balance">
            Let’s get you dressed.
          </h1>
          <Contour lines={3} seed={2} className="mt-5 !w-[240px]" />
          <p className="mt-4 max-w-[490px] text-[14.5px] leading-relaxed text-ink-primary/75">
            Tell me anything about the day — the weather, the plan, the trousers that are in the wash — or
            leave it blank and I’ll start rummaging through the closet. You can keep talking to me after;
            the whole thing is a conversation.
          </p>
        </section>

        <section className="mt-auto max-w-[760px] pt-10">
          {items.length === 0 ? (
            <div className="sheet px-6 py-5">
              <p className="voice text-[20px] leading-snug">The closet is empty for now.</p>
              <p className="mt-1.5 text-[13px] text-ink-muted">
                Add a few real pieces in Intake and I’ll have something to work with.
              </p>
              <button type="button" onClick={() => go('intake')} className="btn-ink mt-4">
                Add pieces <ArrowRight className="size-4" strokeWidth={1.4} />
              </button>
            </div>
          ) : (
            <div className="sheet px-5 pt-4 pb-4">
              <label htmlFor="brief-context" className="sr-only">
                Anything about today (optional)
              </label>
              <textarea
                id="brief-context"
                rows={2}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    startBrief()
                  }
                }}
                placeholder="What’s today like? (optional)"
                className="block w-full resize-none bg-transparent px-1 text-[15px] leading-[1.55] outline-none placeholder:text-ink-muted/80"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11.5px] text-ink-muted">
                  Leave it blank and I’ll take it from here.
                </span>
                <button
                  type="button"
                  onClick={startBrief}
                  disabled={sending}
                  className="btn-ink !px-6 !py-3"
                >
                  Start Daily Brief <ArrowRight className="size-4" strokeWidth={1.4} />
                </button>
              </div>
            </div>
          )}
          {startError && <ErrorAlert err={startError} className="mt-3" />}
        </section>
      </div>
    )
  }

  return (
    <>
      {/* A paper wash over the faint landscape so prose stays calm to read. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-paper-ground/75"
        style={{ zIndex: -5 }}
      />
      <div className="mx-auto flex h-[calc(100vh-64px)] min-h-[540px] max-w-[1360px] flex-col px-8 pb-3">
        <div ref={scrollRef} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1020px] pt-5 pb-8">
          <div className="mb-7 flex items-center gap-3 text-[11.5px] text-ink-muted">
            <span className="label">Today</span>
            <span className="min-w-0 flex-1">
              <Contour lines={2} seed={1} className="opacity-70" />
            </span>
            {brief?.context ? (
              <span className="max-w-[55%] truncate text-right text-[12px] text-ink-muted/90">
                {brief.context}
              </span>
            ) : null}
          </div>

          <ol className="space-y-7">
            {chat.map((m, i) => (
              <li key={i}>
                <ThreadMessage
                  message={m}
                  brief={brief}
                  items={items}
                  onPickDirection={pickDirection}
                  onChooseOutfit={chooseOutfit}
                  queuedDirectionId={queuedPick?.id}
                  meta={turnMetaByIndex[i]}
                />
              </li>
            ))}
            {sending && (
              <li>
                <ThreadMessage
                  message={{ role: 'assistant', text: '', parts: streamParts }}
                  brief={brief}
                  items={items}
                  onPickDirection={pickDirection}
                  onChooseOutfit={chooseOutfit}
                  queuedDirectionId={queuedPick?.id}
                  streaming
                  liveSteps={liveSteps}
                  liveReasoning={liveReasoning}
                  meta={streamMeta.driver || streamMeta.model ? streamMeta : undefined}
                />
              </li>
            )}
          </ol>
        </div>
      </div>

        <div className="mx-auto w-full max-w-[840px] shrink-0 pt-2">
          {error && <ErrorAlert err={error} className="mb-2" />}
          <ThreadComposer value={draft} onChange={setDraft} onSubmit={sendMessage} disabled={sending} />
        </div>
      </div>
    </>
  )
}
