import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Dialog } from 'radix-ui'
import { ArrowUp, MessageCircle, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { postSse } from '../lib/sse'
import type { ChatMessage, Draft, Item } from '../lib/types'
import { ItemPhoto } from './ItemPhoto'
import { renderInline } from './Prose'
import { LiveToolSteps, ThinkingDots, type LiveStep } from './ToolSteps'

interface Props {
  kind: 'items' | 'intake'
  item: Item | Draft | null
  onClose: () => void
}

interface FixEvent {
  type: string
  text?: string
  tool?: string
  status?: 'start' | 'done'
  assistant?: string
  item?: Item | Draft
  error?: string
}

const CHIPS = ['The colour is wrong', 'It’s the wrong category', 'The label is off', 'The notes don’t match it']

/**
 * "This is wrong": a focused side chat about one piece. Narvis looks at the
 * real original + cleaned photos, pushes back if it thinks the notes are
 * right, and patches fields directly through a tool. Sheets follow the
 * adaptive-drawer pattern seen on 21st.dev, restyled to Fuji Morning.
 */
export function FixSheet({ kind, item, onClose }: Props) {
  return (
    <Dialog.Root open={!!item} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-[60] bg-ink-primary/25" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            window.setTimeout(() => {
              document.querySelector<HTMLTextAreaElement>('[data-fix-input]')?.focus()
            }, 0)
          }}
          className="sheet-panel fixed top-0 right-0 bottom-0 z-[70] flex w-[min(500px,100vw)] flex-col border-l border-hairline-strong bg-paper-ground outline-none"
        >
          {item && <FixChat key={`${kind}:${item.id}`} kind={kind} item={item} onClose={onClose} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function FixChat({
  kind,
  item,
  onClose,
}: {
  kind: 'items' | 'intake'
  item: Item | Draft
  onClose: () => void
}) {
  const { refresh } = useStore()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [streamText, setStreamText] = useState('')
  const [steps, setSteps] = useState<LiveStep[]>([])
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages, streamText, steps, sending])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const send = async (raw: string) => {
    const text = raw.trim()
    if (!text || sending) return
    setDraft('')
    setError(null)
    setSending(true)
    setStreamText('')
    setSteps([])
    const history = messages.filter((m) => m.text.trim())
    setMessages((prev) => [...prev, { role: 'user', text }])
    let failed = false
    try {
      await postSse<FixEvent>('/api/fix', { kind, id: item.id, message: text, history }, (event) => {
        if (event.type === 'text' && event.text) {
          setStreamText((prev) => prev + event.text)
        } else if (event.type === 'tool' && event.tool) {
          setSteps((prev) => {
            if (event.status === 'start') return [...prev, { name: event.tool!, status: 'running' }]
            const copy = [...prev]
            for (let k = copy.length - 1; k >= 0; k--) {
              if (copy[k].name === event.tool && copy[k].status === 'running') {
                copy[k] = { ...copy[k], status: 'done' }
                break
              }
            }
            return copy
          })
        } else if (event.type === 'done') {
          setMessages((prev) => [...prev, { role: 'assistant', text: event.assistant || '…' }])
          setStreamText('')
          if (event.item) void refresh()
        } else if (event.type === 'error') {
          failed = true
          setError(event.error || 'Narvis could not reply.')
        }
      })
    } catch (err) {
      failed = true
      setError((err as Error).message)
    } finally {
      setSending(false)
      setStreamText('')
      setSteps([])
      if (failed) void refresh()
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void send(draft)
    }
  }

  return (
    <>
      <header className="flex items-start gap-3 border-b border-hairline px-5 pt-5 pb-4">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-[3px] bg-paper-garment p-1">
          <ItemPhoto item={item} kind={kind} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
            <MessageCircle className="size-3.5" strokeWidth={1.4} /> This is wrong
          </p>
          <Dialog.Title className="voice mt-1 text-[21px] leading-[1.15] text-balance">{item.label}</Dialog.Title>
          <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
            <span
              className="size-2.5 rounded-full border border-hairline-strong"
              style={{ background: item.color }}
            />
            {item.category} · {item.colorName}
          </p>
        </div>
        <Dialog.Close
          aria-label="Close"
          onClick={onClose}
          className="-mt-1 -mr-1 p-2 text-ink-muted hover:text-ink-primary"
        >
          <X className="size-4" strokeWidth={1.4} />
        </Dialog.Close>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {messages.length === 0 && !sending && (
          <div className="max-w-[380px]">
            <p className="voice text-[17px] leading-[1.5] text-ink-primary/85">
              Something off about this one? Tell me what looks wrong and I’ll look again at the real photos.
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
              Narvis will push back if it thinks the notes are right — and only change what’s actually wrong.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void send(chip)}
                  className="btn-line !py-1.5 !text-[12px]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        <ol className="space-y-4">
          {messages.map((m, i) =>
            m.role === 'user' ? (
              <li key={i} className="flex justify-end">
                <p className="max-w-[85%] rounded-[16px] rounded-br-[4px] border border-hairline bg-paper-garment/85 px-3.5 py-2 text-[13.5px] leading-[1.5] whitespace-pre-wrap">
                  {m.text}
                </p>
              </li>
            ) : (
              <li key={i}>
                <p className="voice text-[15.5px] leading-[1.55] whitespace-pre-wrap text-ink-primary/90">
                  {renderInline(m.text)}
                </p>
              </li>
            ),
          )}
          {sending && (
            <li>
              {streamText ? (
                <p className="voice text-[15.5px] leading-[1.55] whitespace-pre-wrap text-ink-primary/90">
                  {renderInline(streamText)}
                  <span
                    aria-hidden
                    className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[2px] animate-pulse rounded-full bg-ink-slate/75"
                  />
                </p>
              ) : steps.length === 0 ? (
                <ThinkingDots label="Narvis is looking again" />
              ) : null}
              {steps.length > 0 && <LiveToolSteps steps={steps} />}
            </li>
          )}
          {error && (
            <li>
              <p
                role="alert"
                className="rounded-[3px] border border-[#c98e7f] bg-mist-peach/30 px-3 py-2 text-[12px] text-[#8c3f32]"
              >
                {error}
              </p>
            </li>
          )}
        </ol>
        <div ref={endRef} />
      </div>

      <div className="shrink-0 border-t border-hairline bg-paper-ground/95 px-4 pt-3 pb-4">
        <div className="flex items-end gap-2 rounded-[18px] border border-hairline-strong bg-paper-garment px-3.5 py-2 focus-within:border-ink-slate">
          <textarea
            ref={inputRef}
            data-fix-input
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={sending}
            placeholder={sending ? 'Narvis is looking again…' : 'Tell Narvis what looks wrong…'}
            aria-label="Tell Narvis what looks wrong"
            className="max-h-[110px] min-h-[22px] flex-1 resize-none bg-transparent py-1 text-[13.5px] leading-[1.5] outline-none placeholder:text-ink-muted/85 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => void send(draft)}
            disabled={sending || !draft.trim()}
            aria-label="Send"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-ink-primary text-paper-garment transition-transform active:scale-95 disabled:opacity-25"
          >
            <ArrowUp className="size-3.5" strokeWidth={1.7} />
          </button>
        </div>
      </div>
    </>
  )
}
