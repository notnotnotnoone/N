import type { ReactNode } from 'react'
import { cn } from '../lib/utils'
import type { AssistantPart, Brief, ChatMessage, Direction, Item, TurnMeta } from '../lib/types'
import { DirectionCards } from './DirectionCards'
import { OutfitCard } from './OutfitCard'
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
}

/**
 * One turn in the Daily Brief thread. User turns sit in a soft paper bubble on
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
}: Props) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-[18px] rounded-br-[5px] border border-hairline bg-paper-garment/85 px-4 py-2.5 shadow-[0_2px_10px_-8px_rgba(63,60,90,0.4)]">
          <p className="whitespace-pre-wrap text-[14px] leading-[1.55] text-ink-primary/90">{message.text}</p>
        </div>
      </div>
    )
  }

  const parts: AssistantPart[] =
    message.parts ?? (message.text ? [{ type: 'text', text: message.text }] : [])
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
          <div key={`text-${i}`} className={cn('max-w-[760px]', blocks.length > 0 && 'mt-5')}>
            {paras.map((p, pi) => (
              <p
                key={pi}
                className="voice mt-3.5 text-pretty whitespace-pre-wrap text-[17.5px] leading-[1.62] tracking-[-0.002em] text-ink-primary/90 first:mt-0"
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
          <DirectionCards
            key={`dirs-${i}`}
            directions={dirs}
            onPick={onPickDirection}
            queuedDirectionId={queuedDirectionId}
          />,
        )
      }
      i += 1
      continue
    }

    // Group consecutive outfit blocks into one grid.
    const ids: string[] = [part.outfitId]
    let j = i + 1
    while (j < parts.length && parts[j].type === 'outfit') {
      ids.push((parts[j] as { type: 'outfit'; outfitId: string }).outfitId)
      j += 1
    }
    const startKey = i
    i = j
    const found = ids.flatMap((id) => {
      if (!brief) return []
      const idx = brief.outfits.findIndex((o) => o.id === id)
      if (idx < 0) return []
      return [{ outfit: brief.outfits[idx], idx }]
    })
    if (found.length) {
      blocks.push(
        <div
          key={`outfits-${startKey}`}
          className={cn(
            'mt-4 grid gap-4',
            found.length === 1 ? 'max-w-[400px] grid-cols-1' : 'grid-cols-1 sm:grid-cols-2',
          )}
        >
          {found.map(({ outfit, idx }) => (
            <OutfitCard
              key={outfit.id}
              index={idx}
              outfit={outfit}
              pieces={
                outfit.items
                  .map((id) => items.find((it) => it.id === id))
                  .filter((x): x is Item => !!x)
              }
              chosen={brief?.chosenOutfitId === outfit.id}
              onChoose={() => onChooseOutfit(outfit.id)}
            />
          ))}
        </div>,
      )
    }
  }

  const reasoning = streaming ? (liveReasoning ?? '') : (meta?.reasoning ?? '')
  const thinking = !!streaming && parts.length === 0 && !(liveSteps?.length) && !reasoning.trim()

  return (
    <div>
      {(meta?.driver || meta?.model) && (
        <div className="mb-2">
          <DriverModelBadge driver={meta.driver} model={meta.model} />
        </div>
      )}
      {!streaming && (message.tools?.length || meta) ? (
        <SavedToolSteps tools={message.tools ?? []} meta={meta} />
      ) : null}
      {reasoning.trim() ? <ReasoningBlock text={reasoning} streaming={streaming} /> : null}
      {thinking && <ThinkingDots />}
      {blocks}
      {streaming && <LiveToolSteps steps={liveSteps ?? []} />}
    </div>
  )
}
