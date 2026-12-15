import { useId } from 'react'

/**
 * A painted Fuji morning: dawn sky, the mountain in haze, contour ridges
 * stepping down to ink slate. Still on purpose.
 */

/** Smooth ridge line through evenly spaced heights, optionally closed to the bottom. */
function ridge(ys: number[], close = true) {
  const step = 1200 / (ys.length - 1)
  let d = `M0 ${ys[0]}`
  for (let i = 1; i < ys.length; i++) {
    const x0 = (i - 1) * step
    const x1 = i * step
    d += `C${x0 + step / 2} ${ys[i - 1]} ${x1 - step / 2} ${ys[i]} ${x1} ${ys[i]}`
  }
  return close ? `${d}L1200 420L0 420Z` : d
}

const RIDGES = [
  { ys: [292, 270, 286, 302, 296, 278, 262, 280, 270], fill: '#c8b7be' },
  { ys: [318, 312, 296, 322, 334, 316, 306, 296, 312], fill: '#a3a0b6' },
  { ys: [352, 336, 348, 344, 362, 352, 332, 346, 338], fill: '#7989a7' },
  { ys: [372, 378, 366, 380, 376, 392, 378, 366, 374], fill: '#5b6b91' },
  { ys: [404, 396, 406, 398, 408, 402, 410, 400, 396], fill: '#3f507b' },
]

export function ContourHorizon({ className, peak = 0.7 }: { className?: string; peak?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const px = 1200 * peak
  return (
    <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4eae2" />
          <stop offset="0.42" stopColor="#f2e0d6" />
          <stop offset="0.72" stopColor="#ebc8b8" />
          <stop offset="1" stopColor="#d9bcbb" />
        </linearGradient>
        <radialGradient id={`sun${id}`}>
          <stop offset="0" stopColor="#fff6ea" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#f8dcc6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ebc8b8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`fuji${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7989a7" stopOpacity="0.92" />
          <stop offset="0.6" stopColor="#9c97ad" stopOpacity="0.75" />
          <stop offset="1" stopColor="#c8b7be" stopOpacity="0.2" />
        </linearGradient>
        <filter id={`brush${id}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018 0.06" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="9" />
        </filter>
        <filter id={`haze${id}`} x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
      </defs>

      <rect width="1200" height="420" fill={`url(#sky${id})`} />
      <circle cx={px - 250} cy="190" r="170" fill={`url(#sun${id})`} />

      <g filter={`url(#brush${id})`}>
        <path
          d={`M${px - 360} 330C${px - 210} 292 ${px - 112} 196 ${px - 46} 112C${px - 36} 104 ${px - 18} 108 ${px - 6} 103C${px + 8} 108 ${px + 24} 101 ${px + 42} 110C${px + 118} 202 ${px + 222} 292 ${px + 380} 330Z`}
          fill={`url(#fuji${id})`}
        />
        <path
          d={`M${px - 92} 170C${px - 74} 148 ${px - 58} 126 ${px - 46} 112C${px - 36} 104 ${px - 18} 108 ${px - 6} 103C${px + 8} 108 ${px + 24} 101 ${px + 42} 110C${px + 58} 130 ${px + 74} 150 ${px + 94} 172L${px + 62} 156L${px + 48} 184L${px + 26} 150L${px + 6} 196L${px - 16} 154L${px - 34} 180L${px - 52} 152Z`}
          fill="#f6ece6"
          opacity="0.88"
        />
      </g>

      {/* Mist lying across the mountain's waist. */}
      <g filter={`url(#haze${id})`} fill="#f2e2da">
        <ellipse cx={px - 170} cy="262" rx="260" ry="11" opacity="0.85" />
        <ellipse cx={px + 210} cy="236" rx="200" ry="8" opacity="0.7" />
        <ellipse cx="180" cy="232" rx="220" ry="9" opacity="0.6" />
      </g>

      {RIDGES.map((r, i) => (
        <g key={r.fill}>
          <g filter={`url(#brush${id})`}>
            <path d={ridge(r.ys)} fill={r.fill} />
          </g>
          <path d={ridge(r.ys, false)} fill="none" stroke="#fbf3ec" strokeOpacity={0.5 - i * 0.06} strokeWidth="1" />
          {/* Two inner contour lines, the topographic hand. */}
          {i < 4 &&
            [9, 19].map((off) => (
              <path
                key={off}
                d={ridge(
                  r.ys.map((y) => y + off),
                  false,
                )}
                fill="none"
                stroke="#fbf3ec"
                strokeOpacity={0.16}
                strokeWidth="1"
              />
            ))}
        </g>
      ))}
    </svg>
  )
}
