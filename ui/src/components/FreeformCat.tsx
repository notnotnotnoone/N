import { useEffect, useRef } from 'react'
import { CornerDownRight } from 'lucide-react'
import { FogVeil } from '../fog/FogVeil'
import { PixelFogInput } from '../fog/PixelFogInput'
import { CHAT_PHRASE } from '../mock/narvis'
import { Contour } from './Contour'

export interface Message {
  mine: boolean
  text: string
  /** A quiet receipt for something Narvis actually changed. */
  acted?: string
}

interface Props {
  messages: Message[]
  chips: string[]
  thinking: boolean
  draft: string
  onDraft: (text: string) => void
  onSend: (text: string) => void
  className?: string
}

/** Narvis, docked. No avatar, no bubble for him: his words are just the page. */
export function FreeformCat({ messages, chips, thinking, draft, onDraft, onSend, className }: Props) {
  const scroller = useRef<HTMLDivElement>(null)

  const latest = messages.findLastIndex((m) => !m.mine)

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
  }, [messages, thinking])

  return (
    <aside aria-label="Freeform Cat" className={`flex min-h-0 flex-col ${className ?? ''}`}>
      <h2 className="voice px-5 pt-3.5 text-[27px] leading-none tracking-[-0.012em] italic">Freeform Cat</h2>
      <Contour lines={3} seed={2} className="mt-2.5 px-5" />

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-5 py-5" aria-live="polite">
        <div className="flex flex-col gap-4">
          {messages.map((m, i) =>
            m.mine ? (
              <p key={i} className="max-w-[88%] self-end rounded-2xl rounded-br-[4px] bg-mist-peach/50 px-4 py-2.5 text-[14px] leading-[1.5]">
                {m.text}
              </p>
            ) : (
              <FogVeil key={i} veiled={false} appear={i > 0}>
                <div>
                  {/* What he said last stands out; earlier remarks recede. */}
                  <p className={`voice text-[19px] leading-[1.42] tracking-[-0.003em] text-pretty ${i === latest ? '' : 'text-ink-muted'}`}>{m.text}</p>
                  {m.acted && (
                    <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-snug text-ink-muted">
                      <CornerDownRight className="mt-[2px] size-3.5 shrink-0 text-ink-slate/70" strokeWidth={1.4} aria-hidden />
                      <span>{m.acted}</span>
                    </p>
                  )}
                </div>
              </FogVeil>
            ),
          )}
          {thinking && (
            <>
              <span className="sr-only">Narvis is thinking.</span>
              <FogVeil veiled className="h-8 w-36">
                <div />
              </FogVeil>
            </>
          )}
        </div>
      </div>

      <div className="px-3 pt-2">
        {/* Things you might say, written down the margin rather than piled up as pills. */}
        <ul className="mb-2.5 px-2">
          {chips.map((chip, i) => (
            <li key={chip}>
              <Contour seed={i} />
              <button
                type="button"
                disabled={thinking}
                onClick={() => onSend(chip)}
                className="voice w-full rounded-[3px] py-1 text-left text-[16px] leading-snug text-ink-slate italic transition-[padding,background-color,color] duration-200 hover:bg-mist-peach/25 hover:pl-1.5 hover:text-ink-primary disabled:opacity-45"
              >
                {chip}
              </button>
            </li>
          ))}
        </ul>
        <PixelFogInput
          value={draft}
          onChange={onDraft}
          onSubmit={onSend}
          thinking={thinking}
          phrase={CHAT_PHRASE}
          placeholder="Say anything about an outfit"
        />
      </div>
    </aside>
  )
}
