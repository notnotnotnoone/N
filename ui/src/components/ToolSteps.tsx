import { useState } from 'react'
import { Brain, Check, ChevronDown, ChevronRight, LoaderCircle, Sparkles } from 'lucide-react'
import { cn } from '../lib/utils'
import type { ToolCallDetail, TurnMeta } from '../lib/types'

export interface LiveStep {
  name: string
  status: 'running' | 'done'
  args?: unknown
  result?: unknown
}

const LABELS: Record<string, string> = {
  list_closet: 'Leafing through the Closet',
  get_item: 'Looking closely at a piece',
  get_brief: 'Checking what’s already on screen',
  generate_directions: 'Sketching five directions',
  generate_outfit: 'Putting an outfit together',
  swap_outfit_item: 'Swapping a piece',
  update_item_fields: 'Fixing the notes',
}

function toolLabel(name: string): string {
  return LABELS[name] ?? name.replace(/_/g, ' ')
}

function formatMs(ms?: number): string | null {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return null
  if (ms < 1000) return `${Math.round(ms)}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

function formatJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

function StepRow({
  name,
  running,
  args,
  result,
}: {
  name: string
  running?: boolean
  args?: unknown
  result?: unknown
}) {
  const [expanded, setExpanded] = useState(false)
  const hasPayload = args !== undefined || result !== undefined

  return (
    <li className="space-y-1">
      <div className={cn('flex items-center gap-2', running ? 'text-ink-primary' : 'text-ink-muted')}>
        {running ? (
          <LoaderCircle className="size-3.5 shrink-0 animate-spin text-ink-slate" strokeWidth={1.5} />
        ) : (
          <Check className="size-3 shrink-0 text-ink-slate/60" strokeWidth={1.8} />
        )}
        {hasPayload ? (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-left transition-colors hover:text-ink-primary"
          >
            <span>{toolLabel(name)}</span>
            <code className="rounded-[2px] bg-ink-primary/[0.05] px-1 py-0.5 font-mono text-[10.5px] text-ink-slate/80">
              {name}
            </code>
            <ChevronRight
              className={cn('size-3 shrink-0 text-ink-muted/70 transition-transform duration-150', expanded && 'rotate-90')}
              strokeWidth={1.5}
            />
          </button>
        ) : (
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>{toolLabel(name)}</span>
            <code className="rounded-[2px] bg-ink-primary/[0.05] px-1 py-0.5 font-mono text-[10.5px] text-ink-slate/80">
              {name}
            </code>
          </span>
        )}
      </div>
      {expanded && hasPayload && (
        <div className="ml-5 space-y-1.5 rounded-[3px] border border-hairline bg-paper-ground/70 p-2 font-mono text-[11px] leading-relaxed text-ink-primary/80">
          {args !== undefined && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-ink-muted">args</div>
              <pre className="mt-0.5 max-h-40 overflow-auto whitespace-pre-wrap break-words">{formatJson(args)}</pre>
            </div>
          )}
          {result !== undefined && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-ink-muted">result</div>
              <pre className="mt-0.5 max-h-48 overflow-auto whitespace-pre-wrap break-words">{formatJson(result)}</pre>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

export function DriverModelBadge({ driver, model }: { driver?: string; model?: string }) {
  if (!driver && !model) return null
  const text = driver && model ? `${driver} · ${model}` : driver || model
  return (
    <span className="inline-flex items-center rounded-[3px] border border-hairline bg-paper-garment/60 px-1.5 py-0.5 font-mono text-[10.5px] text-ink-muted">
      {text}
    </span>
  )
}

export function ReasoningBlock({ text, streaming }: { text: string; streaming?: boolean }) {
  const [open, setOpen] = useState(false)
  if (!text.trim()) return null

  return (
    <div className="mb-2.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-[11.5px] text-ink-muted transition-colors hover:text-ink-slate"
      >
        <Brain className="size-3" strokeWidth={1.4} />
        <span>{streaming ? 'Thinking…' : 'Thinking'}</span>
        <ChevronDown className={cn('size-3 transition-transform duration-200', open && 'rotate-180')} strokeWidth={1.5} />
      </button>
      {open && (
        <div className="mt-2 max-h-60 overflow-y-auto rounded-[4px] border border-hairline bg-paper-garment/50 px-3 py-2 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-ink-muted">
          {text}
        </div>
      )}
    </div>
  )
}

/**
 * Quiet live checklist of what Narvis is doing, inspired by the Thinking State
 * and Message Thread components seen on 21st.dev (checklist panels, light type).
 */
export function LiveToolSteps({ steps }: { steps: LiveStep[] }) {
  if (!steps.length) return null
  return (
    <div className="mt-4 flex max-w-[540px] items-start gap-2.5 rounded-[4px] border border-hairline bg-paper-garment/60 px-3.5 py-2.5">
      <Sparkles className="mt-0.5 size-3.5 shrink-0 text-ink-slate/70" strokeWidth={1.4} />
      <ul className="min-w-0 flex-1 space-y-1.5 text-[12.5px] leading-snug">
        {steps.map((s, i) => (
          <StepRow key={i} name={s.name} running={s.status === 'running'} args={s.args} result={s.result} />
        ))}
      </ul>
    </div>
  )
}

export function SavedToolSteps({ tools, meta }: { tools: string[]; meta?: TurnMeta }) {
  const [open, setOpen] = useState(false)
  const calls = meta?.toolCalls
  const stepCount = calls?.length ?? tools.length
  const totalStr = formatMs(meta?.durationMs)
  const ttftStr = formatMs(meta?.ttftMs)
  const usage = meta?.usage
  const hasStats = !!(totalStr || ttftStr || usage)

  if (!stepCount && !hasStats) return null

  const label =
    stepCount > 0
      ? `${stepCount} quiet ${stepCount === 1 ? 'step' : 'steps'}`
      : 'turn details'

  const usageParts: string[] = []
  if (typeof usage?.promptTokens === 'number') usageParts.push(`${usage.promptTokens.toLocaleString()} in`)
  if (typeof usage?.completionTokens === 'number') usageParts.push(`${usage.completionTokens.toLocaleString()} out`)
  if (typeof usage?.reasoningTokens === 'number' && usage.reasoningTokens > 0) {
    usageParts.push(`${usage.reasoningTokens.toLocaleString()} reasoning`)
  }

  return (
    <div className="mb-2.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-[11.5px] text-ink-muted transition-colors hover:text-ink-slate"
      >
        <Sparkles className="size-3" strokeWidth={1.4} />
        <span>{label}</span>
        <ChevronDown className={cn('size-3 transition-transform duration-200', open && 'rotate-180')} strokeWidth={1.5} />
      </button>
      {open && (
        <div className="mt-2 max-w-[580px] space-y-2 border-l border-hairline pl-3 text-[12px] text-ink-muted">
          {hasStats && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-ink-muted/90">
              {(totalStr || ttftStr) && (
                <span>
                  {[totalStr ? `${totalStr} total` : null, ttftStr ? `${ttftStr} first token` : null]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              )}
              {usageParts.length > 0 && <span>{usageParts.join(' · ')}</span>}
            </div>
          )}
          {stepCount > 0 && (
            <ul className="space-y-1.5">
              {(calls ?? tools.map((name): ToolCallDetail => ({ name }))).map((step, i) => (
                <StepRow key={i} name={step.name} args={step.args} result={step.result} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export function ThinkingDots({ label = 'Narvis is thinking' }: { label?: string }) {
  return (
    <p className="flex items-center gap-2 text-[12.5px] text-ink-muted" aria-live="polite">
      <span>{label}</span>
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1 animate-bounce rounded-full bg-ink-slate/70"
            style={{ animationDelay: `${i * 140}ms` }}
          />
        ))}
      </span>
    </p>
  )
}
