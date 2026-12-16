import { useEffect, useRef, type KeyboardEvent } from 'react'
import { ArrowUp } from 'lucide-react'

/** Bottom composer for the Daily Brief thread. Enter sends; Shift+Enter breaks a line. */
export function ThreadComposer({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string) => void
  disabled?: boolean
  placeholder?: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [value])

  const submit = () => {
    const text = value.trim()
    if (text && !disabled) onSubmit(text)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div>
      <div className="relative flex items-end gap-2 rounded-[22px] border border-hairline-strong bg-paper-garment px-4 py-2.5 shadow-[0_18px_40px_-24px_rgba(63,60,90,0.45)] transition-colors focus-within:border-ink-slate focus-within:ring-1 focus-within:ring-ink-slate/30">
        <textarea
          ref={ref}
          value={value}
          rows={1}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={disabled}
          placeholder={placeholder ?? (disabled ? 'Narvis is still talking…' : 'Talk to Narvis…')}
          aria-label="Message Narvis"
          className="max-h-[160px] min-h-[24px] flex-1 resize-none bg-transparent py-1 text-[14px] leading-[1.55] outline-none placeholder:text-ink-muted/85 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={submit}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="mb-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-ink-primary text-paper-garment transition-[transform,opacity] duration-150 active:scale-95 disabled:opacity-25"
        >
          <ArrowUp className="size-4" strokeWidth={1.7} />
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-ink-muted/85">
        Enter to send · Shift + Enter for a new line
      </p>
    </div>
  )
}
