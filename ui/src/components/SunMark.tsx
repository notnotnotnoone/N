/** A small morning sun, drawn in the same thin line as the contour strokes. */
const RAYS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * Math.PI) / 4
  const from = 6.8
  const to = 9.2
  return {
    x1: 12 + Math.cos(angle) * from,
    y1: 12 + Math.sin(angle) * from,
    x2: 12 + Math.cos(angle) * to,
    y2: 12 + Math.sin(angle) * to,
  }
})

export function SunMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none">
      <circle cx="12" cy="12" r="4.4" fill="var(--mist-peach)" fillOpacity="0.9" stroke="currentColor" strokeWidth="1.3" />
      {RAYS.map((ray, i) => (
        <path
          key={i}
          d={`M${ray.x1.toFixed(2)} ${ray.y1.toFixed(2)}L${ray.x2.toFixed(2)} ${ray.y2.toFixed(2)}`}
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}
