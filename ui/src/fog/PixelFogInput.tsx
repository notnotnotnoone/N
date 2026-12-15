/**
 * The voice/prompt bar. Ported from studio0's GlyphMoundVoiceInput (dots
 * variant), re-inked for warm paper: fine slate stipple, no glow, no glyphs.
 * Completely still at rest. Dictation here is mocked: it "hears" `phrase`.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useReducedMotion } from 'motion/react'
import { ArrowUp, Mic, Square } from 'lucide-react'
import { cn } from '../lib/utils'

interface Particle {
  born: number
  dur: number
  x0: number
  y0: number
  cx: number
  cy: number
  x1: number
  y1: number
  size: number
  tone: string
}

const TONES = ['63,80,123', '121,137,167', '146,134,160', '63,80,123']

const hn = (a: number, b: number, c: number) => {
  const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453
  return s - Math.floor(s)
}
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

interface Props {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string) => void
  placeholder?: string
  /** What the mock microphone hears. */
  phrase: string
  thinking?: boolean
  className?: string
}

export function PixelFogInput({ value, onChange, onSubmit, placeholder, phrase, thinking, className }: Props) {
  const card = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const reduced = useReducedMotion()

  /** Words heard so far; null when not dictating. */
  const [heard, setHeard] = useState<number | null>(null)
  const words = phrase.split(' ')
  const listening = heard !== null

  const engine = useRef({ env: 0, t: 0, particles: [] as Particle[], spawned: 0 })

  const finish = useCallback(() => {
    setHeard(null)
    onChange(phrase)
  }, [onChange, phrase])

  // Mock recogniser: one word at a time, then hand the text to the field.
  useEffect(() => {
    if (heard === null) return
    const done = heard >= words.length
    const id = window.setTimeout(
      () => (done ? finish() : setHeard(heard + 1)),
      done ? 750 : heard === 0 ? 900 : 190,
    )
    return () => window.clearTimeout(id)
  }, [heard, words.length, finish])

  // Each new word leaves the mound and flies to its place in the line.
  useEffect(() => {
    const e = engine.current
    if (heard === null) {
      e.spawned = 0
      return
    }
    const host = card.current
    if (!host || reduced) return
    const box = host.getBoundingClientRect()
    while (e.spawned < heard) {
      const i = e.spawned++
      const el = wordRefs.current[i]
      if (!el) continue
      const r = el.getBoundingClientRect()
      for (let k = 0; k < Math.min(26, 10 + words[i].length * 2); k++) {
        const x0 = box.width * (0.5 + (Math.random() - 0.5) * 0.24)
        const y0 = box.height - 8 - Math.random() * 26
        const x1 = r.left - box.left + Math.random() * r.width
        const y1 = r.top - box.top + r.height / 2 + (Math.random() - 0.5) * r.height * 0.6
        e.particles.push({
          born: e.t + Math.random() * 0.14,
          dur: 0.42 + Math.random() * 0.22,
          x0,
          y0,
          cx: (x0 + x1) / 2 + (Math.random() - 0.3) * 60,
          cy: Math.min(y0, y1) - 4 - Math.random() * 22,
          x1,
          y1,
          size: 0.6 + Math.random() * 0.9,
          tone: TONES[k % TONES.length],
        })
      }
    }
  }, [heard, words, reduced])

  // Canvas loop: runs only while there is something moving.
  useEffect(() => {
    const host = card.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!host || !cv || !ctx) return
    const e = engine.current
    const target = listening ? 1 : thinking ? 0.46 : 0
    let raf = 0
    let last = performance.now()
    let w = 0
    let h = 0

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
      w = host.clientWidth
      h = host.clientHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (dt: number) => {
      e.t += dt
      const t = e.t
      const still = !!reduced
      e.env = still ? target : e.env + (target - e.env) * Math.min(1, dt * 3.6)
      ctx.clearRect(0, 0, w, h)
      const env = e.env

      const pitch = 4.6
      const cols = Math.floor((w - 16) / pitch)
      const x0 = (w - cols * pitch) / 2
      const c = w * (0.5 + (still ? 0 : 0.035 * Math.sin(t * 0.9) + 0.02 * Math.sin(t * 2.3 + 1)))
      const loud = listening && !still ? 0.7 + 0.3 * Math.abs(Math.sin(t * 7.1) * Math.sin(t * 2.9 + 1)) : 1

      for (let i = 0; i < cols; i++) {
        const x = x0 + (i + 0.5) * pitch
        const dx = Math.abs(x - c) / (w * 0.34)
        const tri = dx < 1 ? (1 - dx) ** 1.2 : 0
        const gau = Math.exp(-(((x - c) / (w * 0.17)) ** 2))
        const hump = 0.26 * Math.exp(-(((x - c - w * 0.11 * Math.sin(t * 1.3 + 1)) / (w * 0.06)) ** 2))
        const height = env * 30 * (0.6 * tri + 0.4 * gau + hump) * loud

        // The resting line: a few still grains, so the bar never looks empty.
        if (hn(i, 1, 0) < 0.55) {
          const a = 0.1 + 0.16 * gau
          ctx.fillStyle = `rgba(63,80,123,${a.toFixed(3)})`
          ctx.fillRect(x, h - 5 - hn(i, 2, 0) * 3, 1, 1)
        }
        if (env < 0.01) continue

        for (let r = 0; r * pitch < height; r++) {
          const n = still ? 0.6 : hn(i, r, Math.floor(t * 11))
          const lv = clamp01((height - r * pitch) / 22 + 0.1)
          if (n < 0.42 * (1 - lv)) continue
          const q = clamp01(lv * (0.35 + 0.9 * n))
          ctx.fillStyle = `rgba(${TONES[(i + r) % TONES.length]},${(0.22 + 0.5 * q).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(x + (n - 0.5) * 1.6, h - 7 - r * pitch, 0.45 + 1.15 * q, 0, 6.283)
          ctx.fill()
        }
      }

      e.particles = e.particles.filter((p) => {
        const u = (t - p.born) / p.dur
        if (u < 0) return true
        if (u > 1.4) return false
        const q = u >= 1 ? 1 : u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2
        const a = 1 - q
        const x = a * a * p.x0 + 2 * a * q * p.cx + q * q * p.x1
        const y = a * a * p.y0 + 2 * a * q * p.cy + q * q * p.y1
        const fade = u <= 1 ? 1 : 1 - (u - 1) / 0.4
        ctx.fillStyle = `rgba(${p.tone},${(0.75 * fade).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(x, y, p.size, 0, 6.283)
        ctx.fill()
        return true
      })
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      draw(dt)
      const resting = target === 0 && e.env < 0.01 && e.particles.length === 0
      if (resting) {
        e.env = 0
        draw(0)
      } else if (!reduced) raf = requestAnimationFrame(tick)
    }

    size()
    raf = requestAnimationFrame(tick)
    const ro = new ResizeObserver(() => {
      size()
      draw(0)
    })
    ro.observe(host)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [listening, thinking, reduced])

  const submit = () => {
    const text = value.trim()
    if (text && !thinking) onSubmit(text)
  }

  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault()
      submit()
    }
  }

  return (
    <div
      ref={card}
      className={cn(
        'relative overflow-hidden rounded-[20px] border border-hairline bg-paper-garment transition-colors duration-200 focus-within:border-hairline-strong',
        className,
      )}
    >
      <div className="relative flex items-start gap-3 px-4 pt-3.5 pb-9">
        <div className="relative min-h-[40px] flex-1 text-[13.5px] leading-5">
          {listening ? (
            <p aria-live="polite">
              {words.map((word, i) => (
                <span key={i}>
                  <span
                    ref={(el) => {
                      wordRefs.current[i] = el
                    }}
                    className="inline-block transition-[opacity,filter] delay-300 duration-500"
                    style={{ opacity: i < heard ? 1 : 0, filter: i < heard ? 'blur(0)' : 'blur(6px)' }}
                  >
                    {word}
                  </span>{' '}
                </span>
              ))}
              {heard === 0 && <span className="absolute top-0 left-0 text-ink-muted">Listening…</span>}
            </p>
          ) : (
            <textarea
              value={value}
              rows={2}
              aria-label={placeholder}
              placeholder={placeholder}
              onChange={(ev) => onChange(ev.target.value)}
              onKeyDown={onKeyDown}
              className="block w-full resize-none outline-none"
            />
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (listening) finish()
            else {
              onChange('')
              setHeard(0)
            }
          }}
          aria-label={listening ? 'Stop dictation' : 'Start dictation'}
          className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full border border-hairline text-ink-slate transition-transform duration-150 active:scale-95"
        >
          {listening ? <Square className="size-3 fill-current" /> : <Mic className="size-4" strokeWidth={1.4} />}
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!value.trim() || listening || thinking}
          aria-label="Send"
          className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-ink-primary text-paper-garment transition-[transform,opacity] duration-150 active:scale-95 disabled:opacity-25"
        >
          <ArrowUp className="size-4" strokeWidth={1.6} />
        </button>
      </div>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  )
}
