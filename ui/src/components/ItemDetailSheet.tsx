import { useState } from 'react'
import { motion } from 'motion/react'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import { useStore } from '../lib/store'
import { FogVeil } from '../fog/FogVeil'
import type { Item } from '../mock/closet'
import { disputeFor, type Dispute } from '../mock/narvis'
import { Contour } from './Contour'
import { Garment } from './Garment'

const ROWS: [keyof Item['spec'], string][] = [
  ['fit', 'Fit'],
  ['fabric', 'Fabric'],
  ['color', 'True colour'],
  ['vibe', 'Vibe and condition'],
]

export function ItemDetailSheet({ item, onClose }: { item: Item | undefined; onClose: () => void }) {
  return (
    <Dialog.Root open={!!item} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-40 bg-ink-primary/25" />
        <Dialog.Content
          aria-describedby={undefined}
          className="sheet-panel fixed top-0 right-0 bottom-0 z-50 grid w-[min(940px,100vw)] grid-cols-1 overflow-y-auto border-l border-hairline-strong bg-paper-ground outline-none md:grid-cols-[1.05fr_1fr]"
        >
          {item && <Sheet key={item.id} item={item} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Sheet({ item }: { item: Item }) {
  const [view, setView] = useState<'front' | 'back'>('front')

  return (
    <>
      <div
        className="relative flex min-h-[420px] flex-col bg-paper-garment"
        onKeyDown={(e) => e.key.toLowerCase() === 'f' && setView((v) => (v === 'front' ? 'back' : 'front'))}
      >
        <button
          type="button"
          onClick={() => setView((v) => (v === 'front' ? 'back' : 'front'))}
          aria-label={`Show ${view === 'front' ? 'back' : 'front'}`}
          className="grid min-h-0 flex-1 cursor-pointer place-items-center p-10"
        >
          <Garment key={view} item={item} view={view} shadow className="flip-in h-full max-h-[560px] w-full" />
        </button>
        <div className="flex justify-center gap-1 pb-7" role="tablist" aria-label="Photo">
          {(['front', 'back'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`relative rounded-full px-4 py-1.5 text-[12.5px] capitalize transition-colors duration-200 ${
                view === v ? 'font-medium text-paper-garment' : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              {view === v && (
                <motion.span
                  layoutId="photo-pill"
                  transition={{ type: 'spring', duration: 0.32, bounce: 0 }}
                  className="absolute inset-0 rounded-full bg-ink-primary"
                />
              )}
              <span className="relative">{v}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col p-10">
        <div className="flex items-start justify-between gap-4">
          <Dialog.Title className="voice text-[clamp(32px,3vw,40px)] leading-[1.06] tracking-[-0.022em] text-balance">{item.label}</Dialog.Title>
          <Dialog.Close aria-label="Close" className="-mt-1 -mr-2 p-2 text-ink-muted transition-colors hover:text-ink-primary">
            <X className="size-4" strokeWidth={1.4} />
          </Dialog.Close>
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          <span className="size-4 rounded-full border border-hairline-strong" style={{ background: item.color }} />
          <span className="text-[14px]">{item.colorName}</span>
          <span className="num text-[11.5px] text-ink-muted">{item.color}</span>
        </div>

        <dl className="mt-7">
          {ROWS.map(([key, name], i) => (
            <div key={key}>
              <Contour seed={i} />
              <div className="grid grid-cols-[136px_1fr] gap-4 py-3">
                <dt className="label pt-1">{name}</dt>
                <dd className="voice text-[17px] leading-[1.35] tracking-[-0.005em]">{item.spec[key]}</dd>
              </div>
            </div>
          ))}
          <Contour lines={3} seed={1} />
        </dl>

        <ThisIsWrong item={item} />
      </div>
    </>
  )
}

function ThisIsWrong({ item }: { item: Item }) {
  const { setItems } = useStore()
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState<{ mine: boolean; text: string }[]>([])
  const [draft, setDraft] = useState('')
  const [dispute, setDispute] = useState<(Dispute & { claim: string }) | null>(null)
  const [settled, setSettled] = useState(false)
  const [thinking, setThinking] = useState(false)

  const say = (text: string) => {
    const claim = text.trim()
    if (!claim || thinking) return
    setDraft('')
    setLines((l) => [...l, { mine: true, text: claim }])
    setThinking(true)
    const first = dispute ?? { ...disputeFor(item, claim), claim }
    window.setTimeout(() => {
      setThinking(false)
      if (!dispute) {
        setDispute(first)
        setLines((l) => [...l, { mine: false, text: first.pushback }])
        return
      }
      setSettled(true)
      setLines((l) => [...l, { mine: false, text: first.concede }])
      // The correction lands on the record itself.
      const shade = /navy|black|blue|green|brown|grey|gray|charcoal|olive|cream|white/i
      const colour = (shade.exec(claim) ?? shade.exec(first.claim))?.[0]
      setItems((items) =>
        items.map((i) =>
          i.id !== item.id
            ? i
            : colour
              ? { ...i, colorName: colour[0].toUpperCase() + colour.slice(1).toLowerCase(), spec: { ...i.spec, color: `Your reading: ${colour.toLowerCase()}` } }
              : { ...i, spec: { ...i.spec, vibe: `${i.spec.vibe}. You say: ${claim.replace(/[.!]+$/, '')}` } },
        ),
      )
    }, 700)
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-line mt-7 self-start">
        This is wrong
      </button>
    )
  }

  return (
    <div className="mt-7">
      <p className="label">Argue it out</p>
      <div className="mt-3.5 flex flex-col gap-3.5" aria-live="polite">
        {lines.map((line, i) =>
          line.mine ? (
            <p key={i} className="max-w-[85%] self-end rounded-2xl rounded-br-[4px] bg-mist-peach/50 px-4 py-2.5 text-[13.5px] leading-[1.5]">
              {line.text}
            </p>
          ) : (
            <p key={i} className="voice flip-in text-[17px] leading-[1.38] tracking-[-0.004em]">
              {line.text}
            </p>
          ),
        )}
      </div>
      {thinking && (
        <FogVeil veiled className="mt-2 h-8 w-40">
          <div />
        </FogVeil>
      )}
      {!settled && (
        <>
          {lines.length === 0 && (
            <div className="mt-3.5 flex flex-wrap gap-2">
              {['The colour is off', 'It fits differently'].map((chip) => (
                <button key={chip} type="button" onClick={() => say(chip)} className="btn-line">
                  {chip}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              say(draft)
            }}
            className="mt-3.5 flex items-center gap-2 border-b border-hairline-strong focus-within:border-ink-slate"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
              aria-label="What is wrong?"
              placeholder={dispute ? 'No, it’s navy…' : 'What did I get wrong?'}
              className="flex-1 py-2.5 text-[14px] outline-none"
            />
            <button type="submit" disabled={!draft.trim()} className="text-[13px] font-medium text-ink-slate disabled:opacity-30">
              Say it
            </button>
          </form>
        </>
      )}
    </div>
  )
}
