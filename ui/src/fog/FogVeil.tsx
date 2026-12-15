import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { cn } from '../lib/utils'

/** The app's one physics law: things dissolve into ink-mist and condense out of it. */

interface Grain {
  x: number
  y: number
  r: number
  color: string
  /** Direction it drifts while dissolving. */
  dx: number
  dy: number
  seed: number
}

const SLATE = ['#3f507b', '#7989a7', '#9d93ab', '#c8a9a6']

interface FogVeilProps {
  /** true: the content is fog. false: it has condensed. */
  veiled: boolean
  /** Extra grain colours, usually the garments behind the veil. */
  colors?: string[]
  /** Start as fog so the first appearance condenses. */
  appear?: boolean
  className?: string
  children: ReactNode
}

export function FogVeil({ veiled, colors, appear, className, children }: FogVeilProps) {
  const host = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const progress = useRef(appear || veiled ? 1 : 0)
  const reduced = useReducedMotion()
  const palette = (colors?.length ? [...colors, ...SLATE] : SLATE).join(',')

  useEffect(() => {
    const el = host.current
    const body = content.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!el || !body || !cv || !ctx) return

    const paint = () => {
      const p = progress.current
      body.style.opacity = String(1 - Math.min(1, p * 1.25))
      body.style.filter = p > 0.01 && !reduced ? `blur(${(p * 9).toFixed(1)}px)` : ''
    }
    paint()

    const target = veiled ? 1 : 0
    if (reduced) {
      progress.current = target
      paint()
      ctx.clearRect(0, 0, cv.width, cv.height)
      return
    }
    if (!veiled && progress.current === 0) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = el.offsetWidth
    const h = el.offsetHeight
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
    const tones = palette.split(',')
    const count = Math.min(1500, Math.round((w * h) / 130))
    const grains: Grain[] = Array.from({ length: count }, (_, i) => {
      // Denser toward the middle, like a bank of mist.
      const x = w * (0.5 + (Math.random() + Math.random() - 1) * 0.56)
      const y = h * (0.5 + (Math.random() + Math.random() - 1) * 0.54)
      return {
        x,
        y,
        r: 0.5 + Math.random() ** 2 * 1.5,
        color: tones[i % tones.length],
        dx: (x - w / 2) * 0.14 + (Math.random() - 0.5) * 30,
        dy: -12 - Math.random() * 34,
        seed: Math.random() * 6.283,
      }
    })

    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const speed = veiled ? 3.2 : 1.55
      const p = progress.current
      progress.current = target > p ? Math.min(1, p + dt * speed) : Math.max(0, p - dt * speed)
      paint()

      const q = progress.current
      const t = now / 1000
      const scatter = (1 - q) ** 1.6
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      if (q > 0) {
        for (const g of grains) {
          const sway = 3.5 * q
          const x = g.x + g.dx * scatter + Math.sin(t * 0.9 + g.seed) * sway
          const y = g.y + g.dy * scatter + Math.cos(t * 0.7 + g.seed * 2) * sway
          const breathe = 0.7 + 0.3 * Math.sin(t * 1.6 + g.seed + g.x * 0.02)
          ctx.globalAlpha = Math.min(1, q * 1.5) * 0.55 * breathe
          ctx.fillStyle = g.color
          ctx.beginPath()
          ctx.arc(x, y, g.r, 0, 6.283)
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }
      // Keep breathing while veiled; stop entirely once clear.
      if (veiled || q > 0) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [veiled, reduced, palette])

  return (
    <div ref={host} className={cn('relative', className)} aria-busy={veiled}>
      {/* Opacity and blur are written by the effect so React never fights the animation. */}
      <div ref={content} className="h-full">
        {children}
      </div>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  )
}
