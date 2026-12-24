import type { ReactNode } from 'react'
import { cn } from '../lib/utils'
import { partsOf, type Brief, type ChatMessage, type Direction, type Item, type TurnMeta } from '../lib/types'
import { DirectionRidges } from './DirectionRidges'
import { OutfitCard } from './OutfitCard'
import { Crest } from './Paper'
import { renderInline } from './Prose'
import {
  DriverModelBadge,
  LiveToolSteps,
  ReasoningBlock,
  SavedToolSteps,
  ThinkingDots,
  type LiveStep,
} from './ToolSteps'

interface Props {
  message: ChatMessage
  brief: Brief | null
  items: Item[]
  onPickDirection: (direction: Direction) => void
  onChooseOutfit: (outfitId: string) => void
  queuedDirectionId?: string | null
  streaming?: boolean
  liveSteps?: LiveStep[]
  liveReasoning?: string
  meta?: TurnMeta
  /** Spoken in the painting's sky, above the ridges. */
  sky?: boolean
  /** The rest of a turn that began in the sky: no second badge or step list. */
  continued?: boolean
  /** Directions come up as they arrive, and stand still when a saved thread is reopened. */
  rise?: boolean
}

/** Words keep to one column; ridges and outfits run the full width of the window. */
const COLUMN = 'mx-auto w-full max-w-[1360px] px-4 sm:px-8'

/**
 * One turn in the Daily Brief thread. User turns sit in a soft peach bubble on
 * the right; Narvis replies as quiet serif prose with direction and outfit
 * blocks living inside the message itself. Layout follows the calm
 * light-thread reference (Message Thread / chat panel) found on 21st.dev.
 */
export function ThreadMessage({
  message,
  brief,
  items,
  onPickDirection,
  onChooseOutfit,
  queuedDirectionId,
  streaming,
  liveSteps,
  liveReasoning,
  meta,
  sky,
  continued,
  rise,
}: Props) {
  if (message.role === 'user') {
    return (
      <div className={cn(COLUMN, 'flex', sky ? 'justify-start' : 'justify-end')}>
        <div
          className={cn(
            'max-w-[min(80%,38rem)] rounded-[20px] px-5 py-3',
            sky ? 'rounded-bl-[5px] bg-paper-garment/75' : 'rounded-br-[5px] bg-mist-peach/45',
          )}
        >
          <p className="whitespace-pre-wrap text-[17px] leading-[1.5]">{message.text}</p>
        </div>
      </div>
    )
  }

  const parts = partsOf(message)
  let lastTextIdx = -1
  parts.forEach((p, idx) => {
    if (p.type === 'text') lastTextIdx = idx
  })
  const toolRunning = !!liveSteps?.some((s) => s.status === 'running')

  const blocks: ReactNode[] = []
  let i = 0
  while (i < parts.length) {
    const part = parts[i]

    if (part.type === 'text') {
      const text = part.text
      const caret = !!streaming && i === lastTextIdx && lastTextIdx === parts.length - 1 && !toolRunning
      if (text.trim()) {
        const paras = text
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
        blocks.push(
          <div key={`text-${i}`} className={cn(COLUMN, blocks.length > 0 && 'mt-10')}>
            {paras.map((p, pi) => (
              <p
                key={pi}
                className={cn(
                  'voice mt-3.5 text-pretty whitespace-pre-wrap first:mt-0',
                  sky && text.length < 150
                    ? 'max-w-[18.5em] text-[clamp(27px,2.55vw,44px)] leading-[1.12] tracking-[-0.02em]'
                    : sky
                      ? 'max-w-[28em] text-[clamp(19px,1.6vw,23px)] leading-[1.42]'
                      : 'max-w-[34em] text-[clamp(21px,1.9vw,28px)] leading-[1.4] tracking-[-0.008em]',
                )}
              >
                {renderInline(p)}
                {caret && pi === paras.length - 1 && (
                  <span
                    aria-hidden
                    className="ml-0.5 inline-block h-[0.92em] w-[2px] translate-y-[2px] animate-pulse rounded-full bg-ink-slate/75"
                  />
                )}
              </p>
            ))}
          </div>,
        )
      }
      i += 1
      continue
    }

    if (part.type === 'directions') {
      const dirs = part.directionIds
        .map((id) => brief?.directions.find((d) => d.id === id))
        .filter((d): d is Direction => !!d)
      if (dirs.length) {
        blocks.push(
          <div key={dirs[0].id} className={blocks.length ? 'mt-8' : undefined}>
            <DirectionRidges directions={dirs} onPick={onPickDirection} queuedDirectionId={queuedDirectionId} rise={rise} />
            {!sky && <Crest className="relative -mt-11 h-11" />}
          </div>,
        )
      }
      i += 1
      continue
    }

    const idx = brief?.outfits.findIndex((o) => o.id === part.outfitId) ?? -1
    const outfit = brief?.outfits[idx]
    if (outfit) {
      blocks.push(
        <div key={outfit.id} className={blocks.length ? 'mt-14' : undefined}>
          <OutfitCard
            index={idx}
            outfit={outfit}
            pieces={outfit.items.map((id) => items.find((it) => it.id === id)).filter((x): x is Item => !!x)}
            chosen={brief?.chosenOutfitId === outfit.id}
            onChoose={() => onChooseOutfit(outfit.id)}
          />
        </div>,
      )
    }
    i += 1
  }

  const reasoning = streaming ? (liveReasoning ?? '') : (meta?.reasoning ?? '')
  const thinking = !!streaming && parts.length === 0 && !(liveSteps?.length) && !reasoning.trim()

  return (
    <div>
      {!continued && (
        <div className={cn(COLUMN, 'flex flex-wrap items-start gap-x-3')}>
          {(meta?.driver || meta?.model) && (
            <div className="mb-2">
              <DriverModelBadge driver={meta.driver} model={meta.model} />
            </div>
          )}
          {!streaming && (message.tools?.length || meta) ? <SavedToolSteps tools={message.tools ?? []} meta={meta} /> : null}
          {reasoning.trim() ? <ReasoningBlock text={reasoning} streaming={streaming} /> : null}
          {thinking && <ThinkingDots />}
        </div>
      )}
      {blocks}
      {streaming && !!liveSteps?.length && (
        <div className={COLUMN}>
          <LiveToolSteps steps={liveSteps} />
        </div>
      )}
    </div>
  )
}
