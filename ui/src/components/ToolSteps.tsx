import { useState } from 'react'
import { Check, ChevronDown, LoaderCircle, Sparkles } from 'lucide-react'
import { cn } from '../lib/utils'

export interface LiveStep {
  name: string
  status: 'running' | 'done'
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

/**
 * Quiet live checklist of what Narvis is doing, inspired by the Thinking State
 * and Message Thread components seen on 21st.dev (checklist panels, light type).
 */
export function LiveToolSteps({ steps }: { steps: LiveStep[] }) {
  if (!steps.length) return null
  return (
    <div className="mt-4 flex max-w-[420px] items-start gap-2.5 rounded-[4px] border border-hairline bg-paper-garment/60 px-3.5 py-2.5">
      <Sparkles className="mt-0.5 size-3.5 shrink-0 text-ink-slate/70" strokeWidth={1.4} />
      <ul className="space-y-1.5 text-[12.5px] leading-snug">
        {steps.map((s, i) => (
          <li
            key={i}
            className={cn('flex items-center gap-2', s.status === 'running' ? 'text-ink-primary' : 'text-ink-muted')}
          >
            {s.status === 'running' ? (
              <LoaderCircle className="size-3.5 animate-spin text-ink-slate" strokeWidth={1.5} />
            ) : (
              <Check className="size-3.5 text-ink-slate/65" strokeWidth={1.8} />
            )}
            <span>{toolLabel(s.name)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SavedToolSteps({ tools }: { tools: string[] }) {
  const [open, setOpen] = useState(false)
  const labels = tools.map(toolLabel)
  if (!labels.length) return null
  return (
    <div className="mb-2.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-[11.5px] text-ink-muted transition-colors hover:text-ink-slate"
      >
        <Sparkles className="size-3" strokeWidth={1.4} />
        <span>{labels.length} quiet {labels.length === 1 ? 'step' : 'steps'}</span>
        <ChevronDown className={cn('size-3 transition-transform duration-200', open && 'rotate-180')} strokeWidth={1.5} />
      </button>
      {open && (
        <ul className="mt-2 space-y-1 border-l border-hairline pl-3 text-[12px] text-ink-muted">
          {labels.map((label, i) => (
            <li key={i} className="flex items-center gap-2">
              <Check className="size-3 text-ink-slate/55" strokeWidth={1.8} />
              {label}
            </li>
          ))}
        </ul>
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
