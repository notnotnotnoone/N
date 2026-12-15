import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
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

export function IntakeScreen() {
  const { setItems, go } = useStore()
  const [step, setStep] = useState<Step>('drop')
  const [over, setOver] = useState(false)
  const [batch, setBatch] = useState(() => INTAKE_BATCH.map((p) => ({ ...p, approved: false })))

  useEffect(() => {
    if (step !== 'cleaning') return
    const id = window.setTimeout(() => setStep('review'), 2600)
    return () => window.clearTimeout(id)
  }, [step])

  const approve = (ids: string[]) => {
    const fresh: Item[] = batch.filter((p) => ids.includes(p.item.id) && !p.approved).map((p) => p.item)
    setBatch((b) => b.map((p) => (ids.includes(p.item.id) ? { ...p, approved: true } : p)))
    setItems((items) => [...items, ...fresh.filter((f) => !items.some((i) => i.id === f.id))])
  }
  const waiting = batch.filter((p) => !p.approved)

  return (
    <div className="mx-auto max-w-[1360px] px-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-4">
        <div>
          <h1 className="voice text-[36px] leading-tight">
            {step === 'drop' && 'Toss it on the bed. Snap. Next.'}
            {step === 'cleaning' && 'Sorting. Sit down.'}
            {step === 'review' && (waiting.length ? 'Check my work.' : 'All in. That was painless.')}
          </h1>
          <p className="mt-1.5 text-[13px] text-ink-muted">
            {step === 'drop' && 'Individual photos, no hangers. Backs are optional. I’ll do the labelling.'}
            {step === 'cleaning' && 'Cutting out backgrounds, pairing fronts with backs, writing notes.'}
            {step === 'review' && 'Rename anything that’s wrong, then approve.'}
          </p>
        </div>
        {step === 'review' &&
          (waiting.length ? (
            <button type="button" onClick={() => approve(waiting.map((p) => p.item.id))} className="btn-ink">
              <Check className="size-4" strokeWidth={1.6} /> Approve all <span className="num text-[11px] opacity-70">{waiting.length}</span>
            </button>
          ) : (
            <button type="button" onClick={() => go('room')} className="btn-ink">
              See them in the closet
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
              setStep('cleaning')
            }}
            className={`relative grid h-[440px] place-items-center transition-colors ${over ? 'bg-mist-peach/30' : ''}`}
          >
            <Contour lines={3} seed={2} className="absolute inset-x-0 top-0" />
            <Contour lines={3} seed={2} className="absolute inset-x-0 bottom-0" />
            <div className="text-center">
              <p className="voice text-[24px]">Drop the whole batch here</p>
              <p className="mt-2 text-[12.5px] text-ink-muted">
                This is the sandbox: whatever you drop, I’ll use the sample batch and keep your files to myself.
              </p>
              <button type="button" onClick={() => setStep('cleaning')} className="btn-line mt-6">
                Use the sample batch
              </button>
            </div>
          </div>
        )}

        {step === 'cleaning' && <Cleaning />}

        {step === 'review' && (
          <FogVeil veiled={false} appear>
            <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {batch.map((p) => (
                <li key={p.item.id} className="sheet flex flex-col p-6">
                  <p className="text-right text-[11px] text-ink-muted">
                    {p.gap === undefined ? (
                      'front only'
                    ) : (
                      <>
                        paired · <span className="num">{p.gap}</span> s apart
                      </>
                    )}
                  </p>
                  <div className="mt-4 grid h-52 grid-cols-2 gap-4">
                    <figure className="flex min-h-0 flex-col">
                      <Garment item={p.item} shadow className="min-h-0 w-full flex-1 p-2" />
                      <figcaption className="pb-1 text-center text-[11px] text-ink-muted">Front</figcaption>
                    </figure>
                    <figure className="flex min-h-0 flex-col">
                      {p.gap === undefined ? (
                        <p className="voice m-auto max-w-[150px] text-center text-[14px] text-ink-muted italic">
                          No back. A plain one doesn’t need it.
                        </p>
                      ) : (
                        <>
                          <Garment item={p.item} view="back" shadow className="min-h-0 w-full flex-1 p-2" />
                          <figcaption className="pb-1 text-center text-[11px] text-ink-muted">Back</figcaption>
                        </>
                      )}
                    </figure>
                  </div>
                  <Contour lines={2} seed={p.item.label.length} className="my-3" />
                  <InlineEdit
                    label="Item name"
                    value={p.item.label}
                    onChange={(label) => setBatch((b) => b.map((x) => (x.item.id === p.item.id ? { ...x, item: { ...x.item, label } } : x)))}
                    className="voice text-[20px]"
                  />
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                    {p.item.spec.fit}. {p.item.spec.fabric}.
                  </p>
                  <div className="mt-4 flex justify-end">
                    {p.approved ? (
                      <span className="flex items-center gap-1.5 py-2 text-[12.5px] text-ink-slate">
                        <Check className="size-4" strokeWidth={1.6} /> In the closet
                      </span>
                    ) : (
                      <button type="button" onClick={() => approve([p.item.id])} className="btn-line">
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
      <ul className="flex h-[440px] flex-wrap content-center items-center justify-center gap-6 rounded-[20px] bg-mist-mauve/30 p-8">
        {SHOTS.map((shot, i) => (
          <li
            key={`${shot.item.id}-${shot.view}`}
            className="h-40 w-36 border-[6px] border-paper-garment bg-[#ddd3cf] p-2 shadow-[0_8px_24px_-12px_rgba(31,38,51,0.4)]"
            style={{ transform: `rotate(${TILT[i % TILT.length]}deg)` }}
          >
            <Garment item={shot.item} view={shot.view} decorative className="h-full w-full" />
          </li>
        ))}
      </ul>
    </FogVeil>
  )
}
