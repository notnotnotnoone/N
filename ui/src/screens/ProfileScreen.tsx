import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Plus, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { FogVeil } from '../fog/FogVeil'
import { PixelFogInput } from '../fog/PixelFogInput'
import { InlineEdit } from '../components/InlineEdit'
import { Contour } from '../components/Contour'
import { CLOSING, QUESTIONS, type Profile } from '../mock/profile'

interface Line {
  mine: boolean
  text: string
}

export function ProfileScreen() {
  const { setProfile } = useStore()
  const [step, setStep] = useState(0)
  const [lines, setLines] = useState<Line[]>([{ mine: false, text: QUESTIONS[0].ask }])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const question = QUESTIONS[step]

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [lines, thinking])

  const answer = (raw: string) => {
    const text = raw.trim()
    if (!text || thinking || !question) return
    setDraft('')
    setLines((l) => [...l, { mine: true, text }])
    // Writing to the card is instant; only Narvis's reply takes a beat.
    setProfile((p) => (question.field === 'build' ? { ...p, build: text } : { ...p, [question.field]: [...new Set([...p[question.field], text])] }))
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
              <FogVeil veiled className="h-10 w-52">
                <div />
              </FogVeil>
            )}
            <div ref={end} />
          </div>
        </div>

        {question && (
          <div className="px-10 pb-2">
            <div className="mx-auto max-w-[580px]">
              <Contour lines={3} className="mb-4" />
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
        )}
      </section>

      <ProfileCard />
    </div>
  )
}

function ProfileCard() {
  const { profile, setProfile } = useStore()
  const [photo, setPhoto] = useState<string | null>(null)
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setProfile((p) => ({ ...p, [key]: value }))

  return (
    <aside className="flex h-[calc(100vh-96px)] min-h-[520px] flex-col overflow-y-auto px-4 pt-8">
      <h2 className="voice text-[32px] leading-none tracking-[-0.02em]">Profile</h2>

      <p className="label mt-7">Build</p>
      <InlineEdit label="Build" value={profile.build} onChange={(v) => set('build', v)} className="voice mt-1.5 w-full text-[17.5px] leading-[1.3] tracking-[-0.005em]" />

      <List title="Where the clothes go" addLabel="Add a place" values={profile.contexts} onChange={(v) => set('contexts', v)} />
      <List title="Never make me look like" addLabel="Add an anti-goal" values={profile.antiGoals} onChange={(v) => set('antiGoals', v)} />

      <p className="label mt-8">Reference photo</p>
      <label className="relative mt-2.5 grid min-h-[190px] flex-1 cursor-pointer place-items-center overflow-hidden rounded-[3px] transition-colors focus-within:outline-[1.5px] focus-within:outline-ink-slate hover:bg-mist-peach/20">
        <Contour lines={2} seed={1} className="absolute inset-x-0 top-0" />
        <Contour lines={2} seed={1} className="absolute inset-x-0 bottom-0" />
        {photo ? (
          <img src={photo} alt="Your reference" className="absolute inset-0 h-full w-full object-contain" />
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

function List({ title, addLabel, values, onChange }: { title: string; addLabel: string; values: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="mt-7">
      <p className="label">{title}</p>
      <ul className="mt-2.5">
        {values.map((value, i) => (
          <li key={i} className="group relative flex items-start gap-2 pt-1.5 pb-3.5">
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
              onClick={() => onChange(values.filter((_, j) => j !== i))}
              className="mt-1 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <X className="size-3.5" strokeWidth={1.4} />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange([...values, ''])} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-slate transition-colors hover:text-ink-primary">
        <Plus className="size-4" strokeWidth={1.4} /> {addLabel}
      </button>
    </div>
  )
}
