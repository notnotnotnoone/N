import { useEffect, useState } from 'react'
import { W, conifers, hash, ridge, shift } from './ridge'

const FAR = [478, 452, 466, 440, 462, 470, 448, 466, 478, 456, 470, 462, 480]
const MID = [508, 490, 476, 498, 512, 494, 504, 516, 500, 486, 502, 514, 496]
const NEAR = [524, 514, 532, 540, 526, 546, 538, 522, 536, 548, 530, 518, 534]

const FUJI =
  'M660 520C812 476 926 344 994 196C1000 183 1009 176 1018 178L1032 169L1049 177L1066 168L1082 176C1091 176 1097 184 1103 196C1176 340 1292 462 1470 508L1470 540L660 540Z'
const BIRDS = 'M780 214q7-7 13 0q6-7 13 0M826 196q5-5 10 0q5-5 10 0M806 240q4-4 8 0q4-4 8 0'
const CLOUDS = [
  { d: 'M690 112C750 104 786 112 830 106C876 101 930 108 988 100C944 112 902 110 868 117C820 124 748 112 690 112Z', o: 0.6 },
  { d: 'M1130 232C1230 222 1330 228 1440 220L1440 232C1340 238 1220 242 1130 232Z', o: 0.6 },
  { d: 'M600 368C690 360 790 366 912 358C830 374 690 376 600 368Z', o: 0.75 },
]

/** A point on the cone: `u` runs -1 (left flank) to 1 (right), `t` runs summit to foot. */
function onCone(u: number, t: number): [number, number] {
  const bez = (p: number[]) => {
    const r = 1 - t
    return r * r * r * p[0] + 3 * r * r * t * p[1] + 3 * r * t * t * p[2] + t * t * t * p[3]
  }
  const k = (u + 1) / 2
  const x = bez([994, 926, 812, 660]) * (1 - k) + bez([1103, 1176, 1292, 1470]) * k
  const y = bez([196, 344, 476, 520]) * (1 - k) + bez([196, 340, 462, 508]) * k
  return [x, y]
}
const at = (u: number, t: number) => onCone(u, t).map((n) => n.toFixed(1)).join(' ')

/** Snow runs down the gullies in long and short fingers, and thins toward the edges. */
const TEETH = Array.from({ length: 53 }, (_, i) => {
  const u = -1 + (i / 52) * 2
  const gully = i % 2 === 1
  const long = hash(i + 61) ** 2
  return { u, t: gully ? 0.2 + long * 0.3 : 0.1 + hash(i + 17) * 0.09 }
})
const RIM = 'L994 196C1000 183 1009 176 1018 178L1032 169L1049 177L1066 168L1082 176C1091 176 1097 184 1103 196'
const SNOW = `M${at(-1, TEETH[0].t)}${RIM}${[...TEETH].reverse().map((p) => `L${at(p.u, p.t)}`).join('')}Z`
/** The side turned from the sun, split from the lit one by a broken ridge. */
const SPINE = Array.from({ length: 23 }, (_, i) => 0.1 + i * 0.012 + (i % 2 ? 0.1 : -0.04) * (0.45 + hash(i + 3) * 0.9))
const SHADE = `M1066 168L1082 176C1091 176 1097 184 1103 196L${at(1, 0.4)}L${at(1, 1)}L${[...SPINE]
  .map((u, i) => at(u, 0.03 + (i / (SPINE.length - 1)) * 0.97))
  .reverse()
  .join('L')}Z`
/** Gullies below the snowline: brush lines that follow the slope. */
const GULLIES = Array.from({ length: 34 }, (_, i) => {
  const u = -0.94 + (i / 33) * 1.88 + (hash(i + 5) - 0.5) * 0.04
  const from = 0.3 + hash(i + 31) * 0.24
  const to = from + 0.12 + hash(i + 9) * 0.26
  return { d: `M${at(u, from)}L${at(u, (from + to) / 2)}L${at(u, to)}`, lit: u < 0.1 }
})
/** The waterline wanders a little; a ruled edge would give the paint away. */
const SHORE = [553, 548, 556, 550, 557, 549, 554, 547, 556, 551, 555, 548, 552]

/**
 * How far the cone is raised above its drawn position. Wide, short windows crop
 * the top of the frame, so there the cone alone settles lower and its peak stays
 * clear of the header. Tall, narrow windows get a taller sky, with the
 * mountain set low, so words never cross it.
 */
function useFrame() {
  const read = () => {
    if (window.innerWidth < window.innerHeight) return { box: '600 -560 840 1500', by: 0 }
    const scale = Math.max(window.innerWidth / W, window.innerHeight / 900)
    const cropped = Math.max(0, (900 * scale - window.innerHeight) / 2)
    return { box: '0 0 1440 900', by: Math.round(Math.max(-40, (72 + cropped) / scale - 166)) }
  }
  const [frame, setFrame] = useState(read)
  useEffect(() => {
    const onResize = () => setFrame(read())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return { box: frame.box, lift: `translate(0 ${frame.by})` }
}

const FAR_TREES = conifers(MID, 130, 71, 7)
const TREES = conifers(NEAR, 260, 3, 13)

/** Broken lines on the water: the mountain's reflection, the sun's glitter, then ripples. */
const RIPPLES = Array.from({ length: 96 }, (_, i) => {
  const under = i < 34
  const glint = i >= 70
  const depth = under ? i / 34 : glint ? (i - 70) / 26 : hash(i + 7)
  // Kept to the far shore: words sit on the water below, and nothing strikes through them.
  const y = 558 + depth * (glint ? 62 : 44) + hash(i) * 4
  const spread = 200 * (1 - depth * 0.55)
  const x = under ? 1046 + (hash(i + 11) - 0.5) * spread * 1.6 : glint ? 742 + (hash(i + 11) - 0.5) * (24 + depth * 70) : hash(i + 23) * W
  const len = (under ? 26 + hash(i + 5) * spread * 0.45 : 14 + hash(i + 5) * 60) * (1 - depth * 0.4)
  return { x, y, len, glint, fade: glint ? 0.95 - depth * 0.75 : under ? 0.4 - depth * 0.3 : 0.22 - depth * 0.12 }
})

/** The one landscape: a still painting behind every screen, apart from two slow banks of mist. */
export function Landscape() {
  const { lift, box } = useFrame()
  const cone = (
    <g transform={lift}>
      <path d={FUJI} fill="url(#fuji)" />
      <path d={SHADE} fill="url(#flank)" clipPath="url(#cone-clip)" />
      {GULLIES.map((g) => (
        <path key={g.d} d={g.d} fill="none" stroke={g.lit ? '#f3dcd6' : '#4f6089'} strokeOpacity={g.lit ? 0.22 : 0.2} strokeWidth="1.6" strokeLinecap="round" />
      ))}
      <path d={SNOW} fill="#fbf4ee" clipPath="url(#cone-clip)" />
      <path d={SHADE} fill="#8d97b8" opacity="0.3" clipPath="url(#snow-clip)" />
    </g>
  )
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <svg viewBox={box} preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9e3e6" />
            <stop offset="0.16" stopColor="#f3e8e1" />
            <stop offset="0.36" stopColor="#f3d9cb" />
            <stop offset="0.52" stopColor="#ebc3b5" />
            <stop offset="0.62" stopColor="#dfb6b4" />
          </linearGradient>
          <linearGradient id="water" x1="0" y1="546" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#c9b6c0" />
            <stop offset="0.14" stopColor="#e2cac6" />
            <stop offset="0.5" stopColor="#f0ded4" />
            <stop offset="1" stopColor="#f4eae2" />
          </linearGradient>
          <linearGradient id="fuji" x1="0" y1="180" x2="0" y2="520" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#5d6e98" />
            <stop offset="0.5" stopColor="#8489aa" />
            <stop offset="1" stopColor="#d8bfbf" />
          </linearGradient>
          {/* The shade thins out into the morning haze, so it has no lower edge. */}
          <linearGradient id="flank" x1="0" y1="200" x2="0" y2="490" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3f507b" stopOpacity="0.3" />
            <stop offset="0.6" stopColor="#4f6089" stopOpacity="0.13" />
            <stop offset="1" stopColor="#56678f" stopOpacity="0" />
          </linearGradient>
          {/* Each ridge is deepest at its crest and sinks into mist at its foot. */}
          {[
            ['far', 440, '#bfaebb', '#ddc4c2'],
            ['mid', 474, '#8a8fae', '#b9adbd'],
            ['near', 512, '#4a5b86', '#7c86a6'],
          ].map(([id, y, top, foot]) => (
            <linearGradient key={id} id={`ridge-${id}`} x1="0" y1={y} x2="0" y2="566" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={top as string} />
              <stop offset="1" stopColor={foot as string} />
            </linearGradient>
          ))}
          <linearGradient id="deep" x1="0" y1="553" x2="0" y2="655" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity="0.62" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="on-water" maskUnits="userSpaceOnUse" x="0" y="553" width="1440" height="160">
            <rect y="553" width="1440" height="160" fill="url(#deep)" />
          </mask>
          <clipPath id="cone-clip">
            <path d={FUJI} />
          </clipPath>
          <clipPath id="snow-clip">
            <path d={SNOW} />
          </clipPath>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#fff7ec" />
            <stop offset="0.3" stopColor="#fde6d0" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ebc8b8" stopOpacity="0" />
          </radialGradient>
          <filter id="still" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="1 1.6" />
          </filter>
        </defs>

        <rect y="-900" width={W} height="902" fill="#e9e3e6" />
        <rect width={W} height="900" fill="url(#sky)" />
        <circle cx="742" cy="330" r="290" fill="url(#glow)" />
        <circle cx="742" cy="330" r="33" fill="#fef6eb" />
        {/* High thin cloud, laid on in single strokes. */}
        <g fill="#fbf1ea">
          {CLOUDS.map((c) => (
            <path key={c.d} d={c.d} opacity={c.o} />
          ))}
        </g>
        {cone}
        {/* On the far side of the mountain, clear of the greetings. */}
        <path d={BIRDS} transform="translate(500 66)" fill="none" stroke="#3f507b" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />

        <path d={ridge(FAR, 570)} fill="url(#ridge-far)" />
        {[8, 17, 27].map((by) => (
          <path key={by} d={ridge(shift(FAR, by))} fill="none" stroke="#fbf3ec" strokeOpacity="0.36" />
        ))}
        <path d={FAR_TREES} fill="#7e86a8" />
        <path d={ridge(MID, 570)} fill="url(#ridge-mid)" />
        {[7, 15, 24].map((by) => (
          <path key={by} d={ridge(shift(MID, by))} fill="none" stroke="#fbf3ec" strokeOpacity="0.24" />
        ))}
        <path d={TREES} fill="#3b4b75" />
        <path d={ridge(NEAR, 570)} fill="url(#ridge-near)" />
        {[6, 13].map((by) => (
          <path key={by} d={ridge(shift(NEAR, by))} fill="none" stroke="#fbf3ec" strokeOpacity="0.18" />
        ))}

        <path d={ridge(SHORE, 900)} fill="url(#water)" />
        <rect y="899" width={W} height="400" fill="#f4eae2" />
        {/* The lake holds the mountain and the sun upside down, softened. */}
        <g mask="url(#on-water)">
          <g filter="url(#still)" transform="matrix(1 0 0 -0.4 0 774)">
            {cone}
            <path d={ridge(FAR, 560)} fill="#b3a6b8" />
            <path d={ridge(NEAR, 560)} fill="#5b6b91" />
          </g>
        </g>
        <path d="M40 553H330M392 554H640M712 552H1010M1086 554H1260M1318 553H1420" stroke="#fbf3ec" strokeOpacity="0.5" strokeLinecap="round" />
        {RIPPLES.map((r, i) => (
          <path key={i} d={`M${r.x - r.len / 2} ${r.y}h${r.len}`} stroke={r.glint ? '#fff4e6' : '#5b6b91'} strokeOpacity={r.fade} strokeWidth="1.2" strokeLinecap="round" />
        ))}
      </svg>

      <div className="mist mist-a" />
      <div className="mist mist-b" />
      <div className="paper-grain absolute inset-0" />
    </div>
  )
}
