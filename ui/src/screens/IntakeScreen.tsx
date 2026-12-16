import { useEffect, useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { useStore } from '../lib/store'
import { FogVeil } from '../fog/FogVeil'
import { Garment } from '../components/Garment'
import { InlineEdit } from '../components/InlineEdit'
import { Contour } from '../components/Contour'
import { INTAKE_BATCH, type Item } from '../mock/closet'

type Step = 'drop' | 'cleaning' | 'review'

/** The batch as it arrives: unsorted phone shots on a rumpled bed. */
const SHOTS = INTAKE_BATCH.flatMap(({ item, gap }) =>
  gap === undefined ? [{ item, view: 'front' as const }] : [{ item, view: 'front' as const }, { item, view: 'back' as const }],
)
const TILT = [-7, 5, -3, 8, -6, 3, -9]
const CLEANING_LINES = ['Cutting out backgrounds.', 'Pairing fronts with backs.', 'Writing the notes.']

export function IntakeScreen() {
  const { setItems, go } = useStore()
  const [step, setStep] = useState<Step>('drop')
  const [over, setOver] = useState(false)
  const [phase, setPhase] = useState(0)
  const [batch, setBatch] = useState(() => INTAKE_BATCH.map((p) => ({ ...p, approved: false })))

  const begin = () => {
    setPhase(0)
    setStep('cleaning')
  }

  useEffect(() => {
    if (step !== 'cleaning') return
    const pair = window.setTimeout(() => setPhase(1), 850)
    const notes = window.setTimeout(() => setPhase(2), 1650)
    const done = window.setTimeout(() => setStep('review'), 2600)
    return () => {
      window.clearTimeout(pair)
      window.clearTimeout(notes)
      window.clearTimeout(done)
    }
  }, [step])

  const approve = (ids: string[]) => {
    const fresh: Item[] = batch.filter((p) => ids.includes(p.item.id) && !p.approved).map((p) => p.item)
    setBatch((b) => b.map((p) => (ids.includes(p.item.id) ? { ...p, approved: true } : p)))
    setItems((items) => [...items, ...fresh.filter((f) => !items.some((i) => i.id === f.id))])
  }
  const waiting = batch.filter((p) => !p.approved)

  return (
    <div className="mx-auto max-w-[1360px] px-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-6">
        <div>
          <h1 className="voice text-[clamp(38px,4.2vw,56px)] leading-[1.04] tracking-[-0.025em] text-balance">
            {step === 'drop' && 'Toss it on the bed. Snap. Next.'}
            {step === 'cleaning' && 'Sorting. Sit down.'}
            {step === 'review' && (waiting.length ? 'Check my work.' : 'All in. That was painless.')}
          </h1>
          {step === 'cleaning' ? (
            <p key={phase} className="voice flip-in mt-2.5 max-w-[560px] text-[18px] leading-[1.4] tracking-[-0.004em] text-ink-primary/80 italic">
              {CLEANING_LINES[phase]}
            </p>
          ) : (
            <p className="mt-2.5 max-w-[560px] text-[14px] leading-relaxed text-ink-muted">
              {step === 'drop' && 'Individual photos, no hangers. Backs are optional. I’ll do the labelling.'}
              {step === 'review' && (waiting.length ? 'Rename anything that’s wrong, then approve.' : `${batch.length} pieces folded into the closet. Go and look.`)}
            </p>
          )}
        </div>
        {step === 'review' &&
          (waiting.length ? (
            <button type="button" onClick={() => approve(waiting.map((p) => p.item.id))} className="btn-ink px-5 py-3 text-[13.5px]">
              <Check className="size-4" strokeWidth={1.6} /> Approve all <span className="num text-[11.5px] opacity-75">{waiting.length}</span>
            </button>
          ) : (
            <button type="button" onClick={() => go('room')} className="btn-ink px-5 py-3 text-[13.5px]">
              See them in the closet <ArrowRight className="btn-arrow size-4" strokeWidth={1.5} />
            </button>
          ))}
      </div>

      <div className="mt-8">
        {step === 'drop' && (
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setOver(false)
              begin()
            }}
            className={`relative grid h-[calc(100vh-280px)] min-h-[380px] place-items-center transition-colors duration-200 ${over ? 'bg-mist-peach/30' : ''}`}
          >
            <Contour lines={3} seed={2} className="absolute inset-x-0 top-0" />
            <Contour lines={3} seed={2} className="absolute inset-x-0 bottom-0" />
            {/* A soft patch of paper, so the drawing never strikes through the words. */}
            <div className="bg-[radial-gradient(closest-side,rgba(244,234,226,0.94)_45%,rgba(244,234,226,0))] px-20 py-24 text-center">
              <p key={over ? 'over' : 'rest'} className={`voice text-[clamp(28px,2.8vw,36px)] leading-[1.12] tracking-[-0.018em] text-balance ${over ? 'flip-in' : ''}`}>
                {over ? 'Let go. I’ll take it from here.' : 'Drop the whole batch here'}
              </p>
              <p className="mx-auto mt-3 max-w-[420px] text-[13.5px] leading-relaxed text-ink-muted">
                This is the sandbox: whatever you drop, I’ll use the sample batch and keep your files to myself.
              </p>
              <button type="button" onClick={begin} className="btn-line mt-7 px-5 py-2.5">
                Use the sample batch
              </button>
            </div>
          </div>
        )}

        {step === 'cleaning' && <Cleaning />}

        {step === 'review' && (
          <FogVeil veiled={false} appear>
            {/* The closet's shelf, before they are in it: one sheet, each piece on its own contour. */}
            <ul className="sheet grid grid-cols-1 px-2 py-3 sm:grid-cols-2 lg:grid-cols-4">
              {batch.map((p, i) => (
                <li key={p.item.id} className="flex flex-col px-3.5 pt-4 pb-3.5">
                  <p className="text-right text-[11.5px] text-ink-muted">
                    {p.gap === undefined ? (
                      'front only'
                    ) : (
                      <>
                        paired · <span className="num">{p.gap}</span> s apart
                      </>
                    )}
                  </p>
                  <div className="mt-3 grid h-44 grid-cols-2 gap-2">
                    <Garment item={p.item} shadow className="h-full min-h-0 w-full" />
                    {p.gap === undefined ? (
                      <p className="voice m-auto max-w-[130px] text-center text-[14.5px] leading-snug text-ink-muted italic">
                        No back. A plain one doesn’t need it.
                      </p>
                    ) : (
                      <Garment item={p.item} view="back" shadow className="h-full min-h-0 w-full" />
                    )}
                  </div>
                  <Contour lines={2} seed={i} className="mt-1.5" />
                  <div className="grid grid-cols-2 gap-2 pt-0.5 text-center text-[11.5px] text-ink-muted">
                    <span>Front</span>
                    {p.gap !== undefined && <span>Back</span>}
                  </div>
                  <InlineEdit
                    label="Item name"
                    value={p.item.label}
                    onChange={(label) => setBatch((b) => b.map((x) => (x.item.id === p.item.id ? { ...x, item: { ...x.item, label } } : x)))}
                    className="voice mt-3 w-full text-[21px] leading-[1.15] tracking-[-0.01em]"
                  />
                  <p className="mt-1.5 mb-4 text-[13px] leading-[1.6] text-ink-muted">
                    {p.item.spec.fit}. {p.item.spec.fabric}.
                  </p>
                  <div className="mt-auto flex min-h-[36px] items-center">
                    {p.approved ? (
                      <span
                        role="status"
                        aria-label={`${p.item.label} is in the closet`}
                        className="stamp-in inline-flex items-center gap-2 text-ink-slate"
                        style={{ animationDelay: `${Math.min(i, 6) * 70}ms` }}
                      >
                        <svg viewBox="0 0 36 36" className="size-7 shrink-0" aria-hidden fill="none">
                          <circle cx="18" cy="18" r="15.5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
                          <circle cx="18" cy="18" r="12.2" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="1.6 2.6" />
                          <path d="M11.4 18.6l4.4 4.2 8.9-9.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span className="text-[12.5px] font-medium tracking-[0.01em]">In the closet</span>
                      </span>
                    ) : (
                      <button type="button" onClick={() => approve([p.item.id])} className="btn-line px-4 py-2">
                        Approve
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </FogVeil>
        )}
      </div>
    </div>
  )
}

/** The bed shots go to mist; the review cards condense out of it. */
function Cleaning() {
  const [veiled, setVeiled] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setVeiled(true), 900)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <FogVeil veiled={veiled} colors={INTAKE_BATCH.map((p) => p.item.color)}>
      <ul className="flex h-[calc(100vh-280px)] min-h-[380px] flex-wrap content-center items-center justify-center gap-7 rounded-[20px] bg-mist-mauve/30 p-8">
        {SHOTS.map((shot, i) => (
          <li
            key={`${shot.item.id}-${shot.view}`}
            className="h-44 w-40 border-[6px] border-paper-garment bg-[#ddd3cf] p-2.5 shadow-[0_8px_24px_-12px_rgba(31,38,51,0.4)]"
            style={{ transform: `rotate(${TILT[i % TILT.length]}deg)` }}
          >
            <Garment item={shot.item} view={shot.view} decorative className="h-full w-full" />
          </li>
        ))}
      </ul>
    </FogVeil>
  )
}
