import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, ImagePlus, Plus, Undo2, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { cn } from '../lib/utils'
import { FogVeil } from '../fog/FogVeil'
import { PixelFogInput } from '../fog/PixelFogInput'
import { InlineEdit } from '../components/InlineEdit'
import { Contour } from '../components/Contour'
import { CLOSING, QUESTIONS, type Profile } from '../mock/profile'

interface Line {
  mine: boolean
  text: string
}

interface WetField {
  field: keyof Profile
  value: string
}

export function ProfileScreen() {
  const { setProfile, go } = useStore()
  const [step, setStep] = useState(0)
  const [lines, setLines] = useState<Line[]>([{ mine: false, text: QUESTIONS[0].ask }])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  // The field Narvis just wrote on the card lands wet, then dries.
  const [wet, setWet] = useState<WetField | null>(null)
  const wetTimer = useRef<number | null>(null)
  const end = useRef<HTMLDivElement>(null)
  const question = QUESTIONS[step]

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [lines, thinking])

  useEffect(
    () => () => {
      if (wetTimer.current) window.clearTimeout(wetTimer.current)
    },
    [],
  )

  const answer = (raw: string) => {
    const text = raw.trim()
    if (!text || thinking || !question) return
    setDraft('')
    setLines((l) => [...l, { mine: true, text }])
    // Writing to the card is instant; only Narvis's reply takes a beat.
    setProfile((p) => (question.field === 'build' ? { ...p, build: text } : { ...p, [question.field]: [...new Set([...p[question.field], text])] }))
    setWet({ field: question.field, value: text })
    if (wetTimer.current) window.clearTimeout(wetTimer.current)
    wetTimer.current = window.setTimeout(() => setWet(null), 1900)
    setThinking(true)
    window.setTimeout(() => {
      setThinking(false)
      setStep((s) => s + 1)
      setLines((l) => [...l, { mine: false, text: QUESTIONS[step + 1]?.ask ?? CLOSING }])
    }, 750)
  }

  return (
    <div className="mx-auto grid max-w-[1360px] gap-4 px-8 pb-8 lg:grid-cols-[minmax(0,1fr)_420px]">
      <section className="flex h-[calc(100vh-96px)] min-h-[520px] flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto px-10 py-10" aria-live="polite">
          <div className="mx-auto flex max-w-[580px] flex-col gap-6">
            {lines.map((line, i) =>
              line.mine ? (
                <p key={i} className="max-w-[80%] self-end rounded-2xl rounded-br-[4px] bg-mist-peach/50 px-4 py-2.5 text-[14px] leading-[1.5]">
                  {line.text}
                </p>
              ) : (
                <FogVeil key={i} veiled={false} appear={i > 0}>
                  <p className="voice text-[21px] leading-[1.4] tracking-[-0.008em] text-pretty">{line.text}</p>
                </FogVeil>
              ),
            )}
            {thinking && (
              <>
                <span className="sr-only">Narvis is thinking.</span>
                <FogVeil veiled className="h-10 w-52">
                  <div />
                </FogVeil>
              </>
            )}
            <div ref={end} />
          </div>
        </div>

        {question ? (
          <div className="px-10 pb-2">
            <div className="mx-auto max-w-[580px]">
              <div className="mb-3 flex items-center justify-between gap-4">
                <span className="num text-[11px] leading-none text-ink-slate/80">
                  {String(step + 1).padStart(2, '0')} / {String(QUESTIONS.length).padStart(2, '0')}
                </span>
                <span className="flex w-24 items-center gap-1" aria-hidden>
                  {QUESTIONS.map((_, i) => (
                    <span key={i} className="flex-1">
                      <Contour
                        seed={i + 1}
                        className={`transition-opacity duration-300 ${i < step ? 'opacity-55' : i === step ? 'opacity-90' : 'opacity-25'}`}
                      />
                    </span>
                  ))}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {question.chips.map((chip) => (
                  <button key={chip} type="button" onClick={() => answer(chip)} disabled={thinking} className="btn-line">
                    {chip}
                  </button>
                ))}
              </div>
              <PixelFogInput
                className="sheet mt-4"
                value={draft}
                onChange={setDraft}
                onSubmit={answer}
                thinking={thinking}
                // The mock microphone "hears" one of the answers already on offer.
                phrase={question.chips[0]}
                placeholder="Or say it your way"
              />
            </div>
          </div>
        ) : (
          <div className="px-10 pb-3">
            <div className="mx-auto max-w-[580px] flip-in">
              <Contour lines={3} className="mb-4" />
              <div className="flex justify-end">
                <button type="button" onClick={() => go('brief')} className="btn-ink px-6 py-3 text-[14px]">
                  Open the Daily Brief <ArrowRight className="btn-arrow size-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <ProfileCard wet={wet} />
    </div>
  )
}

function ProfileCard({ wet }: { wet: WetField | null }) {
  const { profile, setProfile } = useStore()
  const [photo, setPhoto] = useState<string | null>(null)
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setProfile((p) => ({ ...p, [key]: value }))

  return (
    <aside className="flex h-[calc(100vh-96px)] min-h-[520px] flex-col overflow-y-auto px-4 pt-8">
      <h2 className="voice text-[32px] leading-none tracking-[-0.02em]">Profile</h2>

      <p className="label mt-7">Build</p>
      <div className={cn('mt-1.5 -mx-1 rounded-[3px] px-1', wet?.field === 'build' && 'fresh-ink')}>
        <InlineEdit label="Build" value={profile.build} onChange={(v) => set('build', v)} className="voice w-full text-[17.5px] leading-[1.3] tracking-[-0.005em]" />
      </div>

      <List
        title="Where the clothes go"
        addLabel="Add a place"
        values={profile.contexts}
        onChange={(v) => set('contexts', v)}
        wetValue={wet?.field === 'contexts' ? wet.value : null}
      />
      <List
        title="Never make me look like"
        addLabel="Add an anti-goal"
        values={profile.antiGoals}
        onChange={(v) => set('antiGoals', v)}
        wetValue={wet?.field === 'antiGoals' ? wet.value : null}
      />

      <p className="label mt-8">Reference photo</p>
      <label className="relative mt-2.5 grid min-h-[190px] flex-1 cursor-pointer place-items-center overflow-hidden rounded-[3px] transition-colors focus-within:outline-[1.5px] focus-within:outline-ink-slate hover:bg-mist-peach/20">
        <Contour lines={2} seed={1} className="absolute inset-x-0 top-0" />
        <Contour lines={2} seed={1} className="absolute inset-x-0 bottom-0" />
        {photo ? (
          <>
            <img src={photo} alt="Your reference" className="flip-in absolute inset-0 h-full w-full object-contain" />
            <span className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-paper-garment/90 px-2.5 py-1 text-[11.5px] font-medium text-ink-slate shadow-[0_1px_2px_rgba(63,60,80,0.08)]">
              <Check className="size-3.5" strokeWidth={1.8} /> In place · click to change
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-2.5 px-6 text-center text-[13px] leading-relaxed text-balance text-ink-muted">
            <ImagePlus className="size-5" strokeWidth={1} />
            One full-body shot, plain light. It stays in this browser tab.
            <span className="btn-line mt-1">Choose a photo</span>
          </span>
        )}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) setPhoto(URL.createObjectURL(file))
          }}
        />
      </label>
    </aside>
  )
}

function List({
  title,
  addLabel,
  values,
  onChange,
  wetValue,
}: {
  title: string
  addLabel: string
  values: string[]
  onChange: (v: string[]) => void
  wetValue: string | null
}) {
  const [removed, setRemoved] = useState<{ value: string; index: number } | null>(null)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const remove = (index: number) => {
    const value = values[index]
    onChange(values.filter((_, j) => j !== index))
    setRemoved({ value, index })
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setRemoved(null), 7000)
  }

  const undo = () => {
    if (!removed) return
    const next = [...values]
    next.splice(Math.min(removed.index, next.length), 0, removed.value)
    onChange(next)
    setRemoved(null)
    if (timer.current) window.clearTimeout(timer.current)
  }

  const wetLast = wetValue === null ? -1 : values.lastIndexOf(wetValue)

  return (
    <div className="mt-7">
      <p className="label">{title}</p>
      <ul className="mt-2.5">
        {values.map((value, i) => (
          <li key={i} className={cn('group relative flex items-start gap-2 pt-1.5 pb-3.5', i === wetLast && 'fresh-ink rounded-[3px]')}>
            <Contour seed={i} className="pointer-events-none absolute inset-x-0 bottom-0" />
            <InlineEdit
              label={`${title} ${i + 1}`}
              value={value}
              autoFocus={value === ''}
              onChange={(v) => onChange(values.map((x, j) => (j === i ? v : x)))}
              className="voice min-w-0 flex-1 text-[17px] leading-[1.3] tracking-[-0.005em]"
            />
            <button
              type="button"
              aria-label={`Delete “${value}”`}
              onClick={() => remove(i)}
              className="mt-1 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <X className="size-3.5" strokeWidth={1.4} />
            </button>
          </li>
        ))}
      </ul>
      {removed && (
        <p role="status" className="flip-in mb-1.5 flex items-center gap-2 text-[12.5px] text-ink-muted">
          Removed.
          <button type="button" onClick={undo} className="inline-flex items-center gap-1 font-medium text-ink-slate transition-colors hover:text-ink-primary">
            <Undo2 className="size-3.5" strokeWidth={1.4} /> Put it back
          </button>
        </p>
      )}
      <button type="button" onClick={() => onChange([...values, ''])} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-slate transition-colors hover:text-ink-primary">
        <Plus className="size-4" strokeWidth={1.4} /> {addLabel}
      </button>
    </div>
  )
}
