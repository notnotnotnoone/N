import { useEffect, useId, useState } from 'react'

/**
 * One landscape, two states, always behind the app. Painted while Narvis greets
 * you; otherwise a faint ink-and-wash drawing of the same scene. Still, apart
 * from the mist.
 */

const W = 1440

/** Smooth line through evenly spaced heights, optionally closed down to `floor`. */
function ridge(ys: number[], floor?: number) {
  const step = W / (ys.length - 1)
  let d = `M0 ${ys[0]}`
  for (let i = 1; i < ys.length; i++) {
    const x = i * step
    d += `C${x - step / 2} ${ys[i - 1]} ${x - step / 2} ${ys[i]} ${x} ${ys[i]}`
  }
  return floor === undefined ? d : `${d}L${W} ${floor}L0 ${floor}Z`
}

const shift = (ys: number[], by: number) => ys.map((y) => y + by)

const hash = (n: number) => {
  const s = Math.sin(n * 91.17) * 43758.5453
  return s - Math.floor(s)
}

const FAR = [478, 452, 466, 440, 462, 470, 448, 466, 478, 456, 470, 462, 480]
const MID = [508, 490, 476, 498, 512, 494, 504, 516, 500, 486, 502, 514, 496]
const NEAR = [524, 514, 532, 540, 526, 546, 538, 522, 536, 548, 530, 518, 534]

const FUJI =
  'M660 520C812 476 926 344 994 196C1000 183 1009 176 1018 178L1032 169L1049 177L1066 168L1082 176C1091 176 1097 184 1103 196C1176 340 1292 462 1470 508L1470 540L660 540Z'
const SNOW =
  'M994 196C1000 183 1009 176 1018 178L1032 169L1049 177L1066 168L1082 176C1091 176 1097 184 1103 196L1148 268C1132 262 1124 254 1116 250C1113 266 1112 286 1106 300C1098 280 1092 256 1084 240C1080 252 1078 262 1072 266C1066 254 1060 246 1054 244C1050 270 1046 306 1038 326C1032 298 1028 262 1018 246C1012 252 1006 268 998 272C996 258 990 246 984 244C976 262 962 282 946 292C950 274 948 262 952 254Z'
/** The waterline wanders a little; a ruled edge would give the paint away. */
const SHORE = [553, 548, 556, 550, 557, 549, 554, 547, 556, 551, 555, 548, 552]

const FLANK = 'M1052 262C1086 318 1170 420 1330 482L1360 580L1130 580C1116 440 1084 330 1052 262Z'
const BIRDS = 'M780 214q7-7 13 0q6-7 13 0M826 196q5-5 10 0q5-5 10 0M806 240q4-4 8 0q4-4 8 0'
const CLOUDS = [
  { d: 'M690 112C750 104 786 112 830 106C876 101 930 108 988 100C944 112 902 110 868 117C820 124 748 112 690 112Z', o: 0.6 },
  { d: 'M1130 232C1230 222 1330 228 1440 220L1440 232C1340 238 1220 242 1130 232Z', o: 0.6 },
  { d: 'M600 368C690 360 790 366 912 358C830 374 690 376 600 368Z', o: 0.75 },
  { d: 'M0 214C90 204 200 210 300 202C220 220 90 224 0 222Z', o: 0.55 },
]
/** The lower edge of the snow only: its sides belong to the mountain's own outline. */
const SNOWLINE =
  'M1148 268C1132 262 1124 254 1116 250C1113 266 1112 286 1106 300C1098 280 1092 256 1084 240C1080 252 1078 262 1072 266C1066 254 1060 246 1054 244C1050 270 1046 306 1038 326C1032 298 1028 262 1018 246C1012 252 1006 268 998 272C996 258 990 246 984 244C976 262 962 282 946 292'
/** Lines that wrap the cone and give it its turn. */
const SLOPES = [
  'M990 270C966 340 916 410 838 468',
  'M1004 300C990 364 956 432 900 488',
  'M1026 340C1022 396 1006 450 978 500',
  'M1062 290C1072 360 1090 430 1120 496',
  'M1092 300C1116 372 1160 440 1222 494',
  'M1120 292C1164 366 1234 436 1330 488',
]

/**
 * How far the cone is raised above its drawn position. Wide, short windows crop
 * the top of the frame, so there the cone alone settles lower and its peak stays
 * clear of the header. Shared by both states so they always line up.
 */
function useLift() {
  const read = () => {
    const scale = Math.max(window.innerWidth / W, window.innerHeight / 900)
    const cropped = Math.max(0, (900 * scale - window.innerHeight) / 2)
    return Math.round(Math.max(-40, (72 + cropped) / scale - 166))
  }
  const [lift, setLift] = useState(read)
  useEffect(() => {
    const onResize = () => setLift(read())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return `translate(0 ${lift})`
}

/** Little conifers standing along the near ridge. */
const TREES = Array.from({ length: 150 }, (_, i) => {
  const cluster = Math.floor(i / 10)
  const x = hash(cluster + 3) * W + (hash(i) - 0.5) * 90
  const at = (Math.min(W, Math.max(0, x)) / W) * (NEAR.length - 1)
  const k = Math.min(NEAR.length - 2, Math.floor(at))
  const t = at - k
  const y = NEAR[k] + (NEAR[k + 1] - NEAR[k]) * t * t * (3 - 2 * t) + 3
  const h = 5 + hash(i + 40) * 9
  return `M${x.toFixed(1)} ${(y - h).toFixed(1)}l${(h * 0.28).toFixed(1)} ${h.toFixed(1)}h${(-h * 0.56).toFixed(1)}Z`
}).join('')

/** Rain strokes fall across the mountain and water, never through the greeting. */
const RAIN = Array.from({ length: 64 }, (_, i) => ({
  x: 620 + hash(i + 3) * 880,
  y: -24 + hash(i + 51) * 750,
  len: 16 + hash(i + 17) * 26,
  fade: 0.14 + hash(i + 29) * 0.18,
}))

/** Broken lines on the water: the mountain's reflection first, then ripples. */
const RIPPLES = Array.from({ length: 70 }, (_, i) => {
  const under = i < 34
  const depth = under ? i / 34 : hash(i + 7)
  // Kept to the far shore: words sit on the water below, and nothing strikes through them.
  const y = 558 + depth * 44 + hash(i) * 4
  const spread = 200 * (1 - depth * 0.55)
  const x = under ? 1046 + (hash(i + 11) - 0.5) * spread * 1.6 : hash(i + 23) * W
  const len = (under ? 26 + hash(i + 5) * spread * 0.45 : 14 + hash(i + 5) * 60) * (1 - depth * 0.4)
  return { x, y, len, fade: under ? 0.5 - depth * 0.36 : 0.22 - depth * 0.12 }
})

/**
 * The same scene as ink and wash, for when the colour has drained away. Same
 * geometry as the painting; strokes get lighter with distance.
 */
function Drawing({ lift, className }: { lift: string; className?: string }) {
  const id = useId()
  const u = (name: string) => `url(#${id}${name})`
  const ink = '#3f507b'
  const paper = 'var(--paper-ground)'
  const hair = { fill: 'none', stroke: ink, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const }
  // Far to near: deeper wash, firmer line.
  const layers = [
    { ys: FAR, wash: '#c8b7be', o: 0.78, line: 0.34 },
    { ys: MID, wash: '#9497b1', o: 0.74, line: 0.5 },
    { ys: NEAR, wash: '#5b6b91', o: 0.78, line: 0.72 },
  ]

  return (
    <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <linearGradient id={`${id}floor`} x1="0" y1="580" x2="0" y2="800" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}y`} maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="900">
          <rect width="1440" height="900" fill={u('floor')} />
        </mask>
        <linearGradient id={`${id}cone`} x1="0" y1="166" x2="0" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6d7da0" stopOpacity="0.92" />
          <stop offset="1" stopColor="#d4bfc0" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="#ebc8b8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ebc8b8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}mist`}>
          <stop offset="0" stopColor={paper} stopOpacity="0.95" />
          <stop offset="1" stopColor={paper} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}hatch`} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(58)">
          <path d="M0 0H11" stroke={ink} strokeOpacity="0.45" strokeWidth="2" />
        </pattern>
        <clipPath id={`${id}mountain`}>
          <path d={FUJI} />
        </clipPath>
      </defs>

      <g mask={u('y')}>
          <circle cx="742" cy="330" r="170" fill={u('glow')} />
          <circle cx="742" cy="330" r="33" fill="#fdf4e8" />
          <circle cx="742" cy="330" r="33" {...hair} strokeOpacity="0.45" />
          {CLOUDS.map((c) => (
            <path key={c.d} d={c.d} {...hair} strokeOpacity="0.28" />
          ))}
          <path d={BIRDS} {...hair} strokeOpacity="0.75" />

          <g transform={lift}>
            <path d={FUJI} fill={paper} />
            <path d={FUJI} fill={u('cone')} />
            <path d={FLANK} fill={u('hatch')} clipPath={u('mountain')} />
            <g clipPath={u('mountain')}>
              <path d={SNOW} fill="#fbf6f1" />
            </g>
            {SLOPES.map((d) => (
              <path key={d} d={d} {...hair} strokeOpacity="0.42" />
            ))}
            <path d={SNOWLINE} {...hair} strokeOpacity="0.6" />
            <path d={FUJI.split('L1470 540')[0]} {...hair} strokeOpacity="0.72" />
          </g>

          {layers.map(({ ys, wash, o, line }, i) => (
            <g key={i}>
              {i === 2 && <path d={TREES} fill="#46577f" opacity="0.8" />}
              <path d={ridge(ys, 900)} fill={paper} />
              <path d={ridge(ys, 900)} fill={wash} opacity={o} />
              <path d={ridge(ys)} {...hair} strokeOpacity={line} />
              {[8, 17].map((by) => (
                <path key={by} d={ridge(shift(ys, by))} {...hair} stroke="#fbf3ec" strokeOpacity="0.55" />
              ))}
              {/* Mist pools between one ridge and the next. */}
              <ellipse cx={[330, 1120, 1330][i]} cy={[492, 512, 532][i]} rx={[380, 320, 220][i]} ry="20" fill={u('mist')} />
            </g>
          ))}

          <path d={ridge(SHORE, 900)} fill={paper} />
          <path d={ridge(SHORE)} {...hair} strokeOpacity="0.4" />
          {RIPPLES.map((r, i) => (
            <path key={i} d={`M${r.x - r.len / 2} ${r.y}h${r.len}`} {...hair} strokeOpacity={Math.min(0.75, r.fade * 1.5)} />
          ))}
      </g>
    </svg>
  )
}

/**
 * `column` fades the drawing to paper where a screen sets text down its right
 * side. `rain` lets the morning answer when the day's context turns wet.
 */
export function Landscape({ painted, column, rain }: { painted: boolean; column: boolean; rain: boolean }) {
  const lift = useLift()
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      data-painted={painted}
      data-column={column}
      data-rain={rain}
    >
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4eae2" />
            <stop offset="0.24" stopColor="#f3e3da" />
            <stop offset="0.44" stopColor="#ecccbd" />
            <stop offset="0.58" stopColor="#e2bdb9" />
          </linearGradient>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d3c0c4" />
            <stop offset="0.12" stopColor="#e6d0ca" />
            <stop offset="0.45" stopColor="#f0e2da" />
            <stop offset="1" stopColor="#f4eae2" />
          </linearGradient>
          <linearGradient id="fuji" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6d7da0" />
            <stop offset="0.55" stopColor="#8f92ae" />
            <stop offset="1" stopColor="#d4bfc0" />
          </linearGradient>
          {/* The shade thins out into the morning haze, so it has no lower edge. */}
          <linearGradient id="flank" x1="0" y1="262" x2="0" y2="490" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#56678f" stopOpacity="0.2" />
            <stop offset="0.6" stopColor="#56678f" stopOpacity="0.14" />
            <stop offset="1" stopColor="#56678f" stopOpacity="0" />
          </linearGradient>
          <clipPath id="cone-clip">
            <path d={FUJI} />
          </clipPath>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#fff7ec" />
            <stop offset="0.3" stopColor="#fbe4cf" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ebc8b8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rainwash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7989a7" stopOpacity="0.34" />
            <stop offset="0.46" stopColor="#8b90ae" stopOpacity="0.22" />
            <stop offset="0.64" stopColor="#c8b7be" stopOpacity="0.08" />
            <stop offset="1" stopColor="#c8b7be" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="rainfade" x1="640" y1="0" x2="980" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <mask id="rainmask" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="900">
            <rect width="1440" height="900" fill="url(#rainfade)" />
          </mask>
          {/* Keep the weather in the sky: below the header, above the words. */}
          <clipPath id="rainclip">
            <rect x="640" y="64" width="800" height="486" />
          </clipPath>
        </defs>

        <g className="paint">
          <rect width={W} height="900" fill="url(#sky)" />
          <circle cx="742" cy="330" r="250" fill="url(#glow)" />
          <circle cx="742" cy="330" r="33" fill="#fdf4e8" />
          {/* High thin cloud, laid on in single strokes. */}
          <g fill="#fbf1ea">
            {CLOUDS.map((c) => (
              <path key={c.d} d={c.d} opacity={c.o} />
            ))}
          </g>
          <g transform={lift}>
          <path d={FUJI} fill="url(#fuji)" />
          <path d={SNOW} fill="#f8efe9" />
          {/* The shaded flank: one broad wash that gives the cone its turn. */}
          <path d={FLANK} fill="url(#flank)" clipPath="url(#cone-clip)" />
          </g>
          {/* Three birds, a long way off. */}
          <path d={BIRDS} fill="none" stroke="#3f507b" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />

          <path d={ridge(FAR, 570)} fill="#c8b7be" />
          {[8, 17].map((by) => (
            <path key={by} d={ridge(shift(FAR, by))} fill="none" stroke="#fbf3ec" strokeOpacity="0.4" />
          ))}
          <path d={ridge(MID, 570)} fill="#9497b1" />
          {[7, 15, 24].map((by) => (
            <path key={by} d={ridge(shift(MID, by))} fill="none" stroke="#fbf3ec" strokeOpacity="0.24" />
          ))}
          <path d={TREES} fill="#46577f" />
          <path d={ridge(NEAR, 570)} fill="#5b6b91" />
          {[6, 13].map((by) => (
            <path key={by} d={ridge(shift(NEAR, by))} fill="none" stroke="#fbf3ec" strokeOpacity="0.18" />
          ))}

          <path d={ridge(SHORE, 900)} fill="url(#water)" />
          <path d="M40 553H330M392 554H640M712 552H1010M1086 554H1260M1318 553H1420" stroke="#fbf3ec" strokeOpacity="0.45" strokeLinecap="round" />
          {RIPPLES.map((r, i) => (
            <path key={i} d={`M${r.x - r.len / 2} ${r.y}h${r.len}`} stroke="#5b6b91" strokeOpacity={r.fade} strokeWidth="1.2" strokeLinecap="round" />
          ))}

          {/* Rain stays inside .paint so it drains with the colour when the plan is done. */}
          <g className="rain-wash">
            <rect width={W} height="900" fill="url(#rainwash)" />
          </g>
          <g className="rain-layer" clipPath="url(#rainclip)" mask="url(#rainmask)">
            {RAIN.map((r, i) => (
              <path
                key={`drop-${i}`}
                d={`M${r.x.toFixed(1)} ${r.y.toFixed(1)}l${(-r.len * 0.24).toFixed(1)} ${r.len.toFixed(1)}`}
                stroke="#3f507b"
                strokeOpacity={r.fade}
                strokeWidth="1.15"
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </g>
        </g>
      </svg>

      <Drawing lift={lift} className="faint absolute inset-0 h-full w-full" />
      <div className="column-fade absolute inset-0" />

      <div className="mist mist-a" />
      <div className="mist mist-b" />
      <div className="paper-grain absolute inset-0" />
    </div>
  )
}
