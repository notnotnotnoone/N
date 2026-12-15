import { useEffect, useRef } from 'react'
import { FogVeil } from '../fog/FogVeil'
import { PixelFogInput } from '../fog/PixelFogInput'
import { CHAT_PHRASE } from '../mock/narvis'
import { Contour } from './Contour'

export interface Message {
  mine: boolean
  text: string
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
      <h2 className="voice px-5 pt-3 text-[24px] italic">Freeform Cat</h2>
      <Contour lines={3} seed={2} className="px-5" />

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-5 py-4" aria-live="polite">
        <div className="flex flex-col gap-4">
          {messages.map((m, i) =>
            m.mine ? (
              <p key={i} className="max-w-[88%] self-end rounded-2xl rounded-br-sm bg-mist-peach/45 px-4 py-2.5 text-[13.5px] leading-relaxed">
                {m.text}
              </p>
            ) : (
              <FogVeil key={i} veiled={false} appear={i > 0}>
                {/* What he said last stands out; earlier remarks recede. */}
                <p className={`voice text-[18px] leading-[1.45] text-pretty ${i === latest ? '' : 'text-ink-muted'}`}>{m.text}</p>
              </FogVeil>
            ),
          )}
          {thinking && (
            <FogVeil veiled className="h-8 w-36">
              <div />
            </FogVeil>
          )}
        </div>
      </div>

      <div className="px-3 pt-3">
        {/* Things you might say, written down the margin rather than piled up as pills. */}
        <ul className="mb-2 px-2">
          {chips.map((chip, i) => (
            <li key={chip}>
              <Contour seed={i} />
              <button
                type="button"
                disabled={thinking}
                onClick={() => onSend(chip)}
                className="voice w-full rounded-[3px] py-0.5 text-left text-[15px] leading-snug text-ink-slate italic hover:bg-mist-peach/25 hover:text-ink-primary disabled:opacity-45"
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
