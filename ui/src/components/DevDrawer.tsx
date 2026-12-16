import { useCallback, useEffect, useState } from 'react'
import { FlaskConical, RefreshCw, RotateCcw, Sparkles, Terminal, Trash2, X } from 'lucide-react'
import { api, type AssistantPart, type Brief, type ChatMessage } from '../lib/types'
import { postSse } from '../lib/sse'
import { useStore } from '../lib/store'
import { ThreadMessage } from './ThreadMessage'
import type { LiveStep } from './ToolSteps'

interface DevStatus {
  devVault: boolean
  hasSeed: boolean
  seedCount: number
  dayOffset: number
  today: string
  driver: string
  driverOverride: string | null
  model: string
  replay: {
    speed: 'instant' | 'fast' | 'realistic'
    scenario: 'normal' | 'slow-early-click' | 'refusal' | 'error'
  }
  lastTurn: {
    at: string
    driver: string
    model: string
    durationMs: number
    itemCount: number
    tasteNoteChars: number
    tools: string[]
    error?: string
  } | null
}

interface PlaygroundEvent {
  type: 'text' | 'tool' | 'part' | 'brief' | 'done' | 'error' | 'trace'
  text?: string
  fresh?: boolean
  tool?: string
  status?: 'start' | 'done'
  part?: AssistantPart
  brief?: Brief
  error?: string
  trace?: Record<string, unknown>
}

interface Props {
  open: boolean
  onClose: () => void
}

export function DevDrawer({ open, onClose }: Props) {
  const store = useStore()
  const [tab, setTab] = useState<'state' | 'playground'>('state')
  const [status, setStatus] = useState<DevStatus | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [errMsg, setErrMsg] = useState<string | null>(null)

  // Playground state
  const [pgDriver, setPgDriver] = useState<string>('')
  const [pgPrompt, setPgPrompt] = useState('Give me a quick 2-sentence read on my current closet.')
  const [pgRunning, setPgRunning] = useState(false)
  const [pgMsg, setPgMsg] = useState<ChatMessage | null>(null)
  const [pgBrief, setPgBrief] = useState<Brief | null>(null)
  const [pgSteps, setPgSteps] = useState<LiveStep[]>([])
  const [pgEvents, setPgEvents] = useState<string[]>([])
  const [pgTrace, setPgTrace] = useState<Record<string, unknown> | null>(null)
  const [pgError, setPgError] = useState<string | null>(null)

  const loadStatus = useCallback(async () => {
    try {
      const s = await api<DevStatus>('/api/dev/status')
      setStatus(s)
    } catch (err) {
      setErrMsg((err as Error).message)
    }
  }, [])

  useEffect(() => {
    if (open) void loadStatus()
  }, [open, loadStatus])

  const updateConfig = async (patch: Record<string, unknown>, afterMessage?: string) => {
    setBusy(true)
    setErrMsg(null)
    setNotice(null)
    try {
      const next = await api<DevStatus>('/api/dev/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      setStatus(next)
      await store.refresh()
      if (afterMessage) setNotice(afterMessage)
    } catch (err) {
      setErrMsg((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const runReset = async (action: string) => {
    setBusy(true)
    setErrMsg(null)
    setNotice(null)
    try {
      const res = await api<{ ok: boolean; message: string; status: DevStatus }>('/api/dev/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      setStatus(res.status)
      setNotice(res.message)
      if (action === 'today' || action === 'next-day' || action === 'reset-day' || action === 'empty' || action === 'restore-seed') {
        store.setBriefLive(false)
      }
      await store.refresh()
    } catch (err) {
      setErrMsg((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const runPg = async (payload: { mode: 'micro' | 'chat'; microType?: string; prompt?: string }) => {
    setPgRunning(true)
    setPgError(null)
    setPgTrace(null)
    setPgEvents([])
    setPgSteps([])
    setPgBrief(null)
    setPgMsg({ role: 'assistant', text: '', parts: [] })

    const appendText = (chunk: string, fresh?: boolean) => {
      setPgMsg((prev) => {
        const cur = prev ?? { role: 'assistant', text: '', parts: [] }
        const parts = [...(cur.parts ?? [])]
        const last = parts[parts.length - 1]
        if (!fresh && last && last.type === 'text') {
          parts[parts.length - 1] = { type: 'text', text: last.text + chunk }
        } else if (last && last.type === 'text' && fresh) {
          parts[parts.length - 1] = { type: 'text', text: last.text + (last.text ? '\n' : '') + chunk }
        } else {
          parts.push({ type: 'text', text: chunk })
        }
        return { ...cur, text: cur.text + chunk, parts }
      })
    }

    try {
      await postSse<PlaygroundEvent>(
        '/api/dev/playground',
        { ...payload, ...(pgDriver ? { driver: pgDriver } : {}) },
        (ev) => {
          setPgEvents((prev) => [...prev.slice(-39), JSON.stringify(ev)])
          if (ev.type === 'text' && ev.text) {
            appendText(ev.text, ev.fresh)
          } else if (ev.type === 'tool' && ev.tool) {
            setPgSteps((prev) => {
              if (ev.status === 'start') return [...prev, { name: ev.tool!, status: 'running' }]
              return prev.map((s) => (s.name === ev.tool && s.status === 'running' ? { ...s, status: 'done' } : s))
            })
          } else if (ev.type === 'brief' && ev.brief) {
            setPgBrief(ev.brief)
          } else if (ev.type === 'part' && ev.part) {
            setPgMsg((prev) => {
              const cur = prev ?? { role: 'assistant', text: '', parts: [] }
              return { ...cur, parts: [...(cur.parts ?? []), ev.part!] }
            })
          } else if (ev.type === 'trace' && ev.trace) {
            setPgTrace(ev.trace)
          } else if (ev.type === 'error' && ev.error) {
            setPgError(ev.error)
          }
        },
      )
    } catch (err) {
      setPgError((err as Error).message)
    } finally {
      setPgRunning(false)
    }
  }

  if (!open) return null

  return (
    <aside
      aria-label="Developer Mode Drawer"
      className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[460px] flex-col border-l border-ink-primary/15 bg-[#f6f3ed]/95 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between border-b border-ink-primary/10 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-ink-slate" />
          <span className="text-[13px] font-medium text-ink-primary">Dev Mode</span>
          {status && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                status.devVault ? 'bg-emerald-900/10 text-emerald-900' : 'bg-amber-900/10 text-amber-900'
              }`}
            >
              {status.devVault ? 'DEV VAULT' : 'REAL VAULT'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void loadStatus()}
            aria-label="Refresh dev status"
            className="rounded-full p-1.5 text-ink-muted hover:bg-ink-primary/5 hover:text-ink-primary"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Dev Mode"
            className="rounded-full p-1.5 text-ink-muted hover:bg-ink-primary/5 hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex border-b border-ink-primary/10 px-5">
        <button
          type="button"
          onClick={() => setTab('state')}
          className={`border-b-2 px-3 py-2 text-[12.5px] font-medium transition ${
            tab === 'state' ? 'border-ink-slate text-ink-primary' : 'border-transparent text-ink-muted hover:text-ink-primary'
          }`}
        >
          State &amp; Brain
        </button>
        <button
          type="button"
          onClick={() => setTab('playground')}
          className={`border-b-2 px-3 py-2 text-[12.5px] font-medium transition ${
            tab === 'playground' ? 'border-ink-slate text-ink-primary' : 'border-transparent text-ink-muted hover:text-ink-primary'
          }`}
        >
          Model Playground
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 text-[12.5px]">
        {errMsg && (
          <div className="mb-3 rounded-lg border border-[#8c3f32]/25 bg-[#8c3f32]/10 px-3 py-2 text-[12px] text-[#8c3f32]">
            {errMsg}
          </div>
        )}
        {notice && (
          <div className="mb-3 rounded-lg border border-emerald-900/20 bg-emerald-900/5 px-3 py-2 text-[12px] text-emerald-950">
            {notice}
          </div>
        )}

        {tab === 'state' && status && (
          <div className="space-y-5">
            {/* Vault Isolation */}
            <section className="rounded-xl border border-ink-primary/10 bg-white/60 p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-ink-primary">Vault Isolation</h3>
                  <p className="text-[11.5px] text-ink-muted">
                    {status.devVault ? 'Using vault/dev-data (safe sandbox)' : 'Using vault/data (your real closet)'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void updateConfig(
                      { devVault: !status.devVault },
                      !status.devVault ? 'Switched to Dev Vault.' : 'Switched back to Real Vault.',
                    )
                  }
                  className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition ${
                    status.devVault
                      ? 'bg-emerald-900 text-white hover:bg-emerald-800'
                      : 'border border-ink-primary/20 bg-white text-ink-primary hover:bg-ink-primary/5'
                  }`}
                >
                  {status.devVault ? 'Dev Vault ON' : 'Use Dev Vault'}
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runReset('today')}
                  className="btn-line flex items-center justify-center gap-1.5 py-1.5 text-[11.5px]"
                >
                  <RotateCcw className="h-3 w-3" /> Reset Today&apos;s Brief
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runReset('next-day')}
                  className="btn-line flex items-center justify-center gap-1.5 py-1.5 text-[11.5px]"
                >
                  Simulate +1 Day
                </button>
              </div>

              {status.dayOffset !== 0 && (
                <div className="mt-2 flex items-center justify-between rounded-lg bg-ink-primary/5 px-2.5 py-1.5 text-[11px] text-ink-muted">
                  <span>
                    Simulated date: <strong className="text-ink-primary">{status.today}</strong> (+{status.dayOffset}d)
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runReset('reset-day')}
                    className="underline hover:text-ink-primary"
                  >
                    Reset date
                  </button>
                </div>
              )}

              {status.devVault && (
                <div className="mt-3 border-t border-ink-primary/10 pt-3">
                  <p className="mb-2 text-[11px] text-ink-muted">
                    Drop test photos in Intake while in Dev Vault, then save as your reusable seed ({status.seedCount} saved).
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runReset('save-seed')}
                      className="btn-line py-1.5 text-[11px]"
                    >
                      Save as Seed
                    </button>
                    <button
                      type="button"
                      disabled={busy || !status.hasSeed}
                      onClick={() => void runReset('restore-seed')}
                      className="btn-line py-1.5 text-[11px] disabled:opacity-40"
                    >
                      Restore Seed
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runReset('empty')}
                      className="btn-line flex items-center justify-center gap-1 py-1.5 text-[11px] text-[#8c3f32]"
                    >
                      <Trash2 className="h-3 w-3" /> Empty
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Brain & Replay Controls */}
            <section className="rounded-xl border border-ink-primary/10 bg-white/60 p-3.5">
              <h3 className="font-medium text-ink-primary">Brain Driver</h3>
              <p className="text-[11.5px] text-ink-muted">
                Active: <code className="text-ink-primary">{status.model}</code>
              </p>

              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                {[
                  { id: null, label: 'Default (.env)' },
                  { id: 'replay', label: 'Replay (Instant)' },
                  { id: 'opencode', label: 'OpenCode (Muse)' },
                  { id: 'openrouter', label: 'OpenRouter' },
                  { id: 'subscription', label: 'Subscription' },
                ].map((opt) => {
                  const active = (status.driverOverride ?? null) === opt.id
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={busy}
                      onClick={() => void updateConfig({ driver: opt.id }, `Driver set to ${opt.label}.`)}
                      className={`rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] transition ${
                        active
                          ? 'border-ink-slate bg-ink-slate text-white'
                          : 'border-ink-primary/15 bg-white text-ink-primary hover:bg-ink-primary/5'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>

              {status.driver === 'replay' && (
                <div className="mt-3 space-y-2 border-t border-ink-primary/10 pt-3">
                  <div>
                    <label className="block text-[11px] font-medium text-ink-muted">Replay Speed</label>
                    <div className="mt-1 flex gap-1.5">
                      {(['instant', 'fast', 'realistic'] as const).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          disabled={busy}
                          onClick={() => void updateConfig({ replay: { speed: sp } })}
                          className={`flex-1 rounded-md border py-1 text-[11px] capitalize ${
                            status.replay.speed === sp
                              ? 'border-ink-slate bg-ink-slate/10 font-medium text-ink-primary'
                              : 'border-ink-primary/15 bg-white text-ink-muted'
                          }`}
                        >
                          {sp}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-ink-muted">Replay Scenario</label>
                    <select
                      value={status.replay.scenario}
                      disabled={busy}
                      onChange={(e) => void updateConfig({ replay: { scenario: e.target.value } })}
                      className="mt-1 w-full rounded-md border border-ink-primary/15 bg-white px-2.5 py-1.5 text-[11.5px] text-ink-primary"
                    >
                      <option value="normal">Normal Daily Brief &amp; Outfits</option>
                      <option value="slow-early-click">Slow Prose (test early direction click)</option>
                      <option value="refusal">Intake: Non-Garment Refusal</option>
                      <option value="error">Stream Error Recovery</option>
                    </select>
                  </div>
                </div>
              )}
            </section>

            {/* Last Turn Inspector */}
            <section className="rounded-xl border border-ink-primary/10 bg-white/60 p-3.5">
              <div className="flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-ink-muted" />
                <h3 className="font-medium text-ink-primary">Last Daily Brief Turn</h3>
              </div>
              {status.lastTurn ? (
                <dl className="mt-2 space-y-1 text-[11.5px]">
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Driver / Model</dt>
                    <dd className="font-mono text-ink-primary">
                      {status.lastTurn.driver} · {status.lastTurn.model}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Duration</dt>
                    <dd className="font-mono text-ink-primary">{status.lastTurn.durationMs} ms</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Context</dt>
                    <dd className="text-ink-primary">
                      {status.lastTurn.itemCount} items · {status.lastTurn.tasteNoteChars} taste chars
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">Tools</dt>
                    <dd className="truncate font-mono text-ink-primary">
                      {status.lastTurn.tools.length ? status.lastTurn.tools.join(', ') : 'none'}
                    </dd>
                  </div>
                  {status.lastTurn.error && (
                    <div className="mt-1 rounded bg-[#8c3f32]/10 p-1.5 text-[11px] text-[#8c3f32]">
                      {status.lastTurn.error}
                    </div>
                  )}
                </dl>
              ) : (
                <p className="mt-1.5 text-[11.5px] text-ink-muted">No Daily Brief turn recorded yet this session.</p>
              )}
            </section>
          </div>
        )}

        {tab === 'playground' && (
          <div className="space-y-4">
            <section className="rounded-xl border border-ink-primary/10 bg-white/60 p-3.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-ink-slate" />
                <h3 className="font-medium text-ink-primary">Micro-Interaction Triggers</h3>
              </div>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Test streaming prose, direction cards, 2D outfit stacks, tool steps, and error states directly.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[
                  { id: 'prose', label: 'Prose Stream' },
                  { id: 'tools', label: 'Tool Steps' },
                  { id: 'directions', label: '5 Directions' },
                  { id: 'outfits', label: 'Outfit Stack' },
                  { id: 'error', label: 'Stream Error' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={pgRunning}
                    onClick={() => void runPg({ mode: 'micro', microType: m.id })}
                    className="btn-line py-1 text-[11px] disabled:opacity-40"
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-ink-primary/10 bg-white/60 p-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-ink-primary">Live Model Sandpit</h3>
                <select
                  value={pgDriver}
                  disabled={pgRunning}
                  onChange={(e) => setPgDriver(e.target.value)}
                  className="rounded-md border border-ink-primary/15 bg-white px-2 py-1 text-[11px] text-ink-primary"
                >
                  <option value="">Use active driver</option>
                  <option value="replay">Replay</option>
                  <option value="opencode">OpenCode (Muse)</option>
                  <option value="openrouter">OpenRouter</option>
                  <option value="subscription">Subscription</option>
                </select>
              </div>
              <textarea
                rows={3}
                value={pgPrompt}
                onChange={(e) => setPgPrompt(e.target.value)}
                className="mt-2 w-full rounded-lg border border-ink-primary/15 bg-white p-2 text-[12px] text-ink-primary focus:outline-none"
                placeholder="Send a test prompt with your current vault context..."
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  disabled={pgRunning}
                  onClick={() => void runPg({ mode: 'chat', prompt: pgPrompt })}
                  className="rounded-full bg-ink-slate px-4 py-1.5 text-[11.5px] font-medium text-white hover:opacity-90 disabled:opacity-40"
                >
                  {pgRunning ? 'Streaming…' : 'Run Sandpit'}
                </button>
              </div>
            </section>

            {(pgMsg || pgError) && (
              <section className="rounded-xl border border-ink-primary/10 bg-white/80 p-3.5">
                <h4 className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink-muted">Live Preview</h4>
                {pgError && (
                  <div className="mb-2 rounded-lg border border-[#8c3f32]/25 bg-[#8c3f32]/10 p-2 text-[11.5px] text-[#8c3f32]">
                    {pgError}
                  </div>
                )}
                {pgMsg && (
                  <ThreadMessage
                    message={pgMsg}
                    brief={pgBrief}
                    items={store.items}
                    onPickDirection={() => {}}
                    onChooseOutfit={() => {}}
                    streaming={pgRunning}
                    liveSteps={pgSteps}
                  />
                )}
                {pgTrace && (
                  <pre className="mt-3 overflow-x-auto rounded-lg bg-ink-primary/5 p-2 text-[10.5px] text-ink-primary">
                    {JSON.stringify(pgTrace, null, 2)}
                  </pre>
                )}
                {pgEvents.length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-[11px] text-ink-muted hover:text-ink-primary">
                      Raw SSE events ({pgEvents.length})
                    </summary>
                    <pre className="mt-1.5 max-h-40 overflow-y-auto rounded-lg bg-ink-primary/5 p-2 text-[10px] text-ink-muted">
                      {pgEvents.join('\n')}
                    </pre>
                  </details>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
