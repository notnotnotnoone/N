import { useId, type ReactNode } from 'react'
import type { GarmentKind, Item, Texture } from '../mock/closet'

/**
 * Drawn stand-ins for garment photos. Every family shares one coordinate box so
 * pieces can be stacked into a mannequin or laid onto the try-on figure.
 */
const BOX: Record<GarmentKind, [number, number]> = {
  tee: [200, 200],
  longsleeve: [200, 200],
  hoodie: [200, 200],
  crew: [200, 200],
  shirt: [200, 200],
  chore: [200, 200],
  bomber: [200, 200],
  overshirt: [200, 200],
  overcoat: [200, 290],
  cargo: [200, 260],
  pleated: [200, 260],
  jeans: [200, 260],
  fatigue: [200, 260],
  skate: [200, 110],
  runner: [200, 110],
  derby: [200, 110],
  beanie: [200, 140],
  cap: [200, 140],
}

interface Drawing {
  /** Filled silhouettes, painted in order. */
  shapes: string[]
  seams?: string[]
  extra?: ReactNode
}

const BODY_LONG =
  'M72 30C84 38 116 38 128 30L156 40C167 45 172 57 176 78L190 164L166 169L150 96L150 188C118 192 82 192 50 188L50 96L34 169L10 164L24 78C28 57 33 45 44 40Z'
const BODY_TEE =
  'M72 30C83 44 117 44 128 30L160 41L191 82L165 100L150 84L151 188C118 192 82 192 49 188L50 84L35 100L9 82L40 41Z'
const BODY_COAT =
  'M72 30C84 36 116 36 128 30L156 40C170 48 176 74 180 102L192 198L168 202L152 108L164 276C122 282 78 282 36 276L48 108L32 202L8 198L20 102C24 74 30 48 44 40Z'

const trousers = (outer: number, hem: number) =>
  `M58 12L142 12C146 30 149 46 150 64L${150 + outer} 248L${102 + hem} 251L101 92L99 92L${98 - hem} 251L${50 - outer} 248L50 64C51 46 54 30 58 12Z`

function draw(kind: GarmentKind, back: boolean, item: Item, ink: string): Drawing {
  const dot = (cx: number, cy: number, r: number) => (
    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={item.accent ?? ink} />
  )

  switch (kind) {
    case 'tee':
      return {
        shapes: [BODY_TEE],
        seams: [
          back ? 'M72 30C84 36 116 36 128 30' : 'M72 30C83 44 117 44 128 30',
          back ? '' : 'M77 29C86 39 114 39 123 29',
          'M50 84L60 46',
          'M150 84L140 46',
          'M52 181C82 185 118 185 148 181',
        ],
      }
    case 'longsleeve':
      return {
        shapes: [BODY_LONG],
        seams: [
          back ? 'M72 30C84 36 116 36 128 30' : 'M72 30C84 44 116 44 128 30',
          'M50 96L58 46',
          'M150 96L142 46',
          'M13 154L37 159',
          'M187 154L163 159',
        ],
      }
    case 'hoodie':
      return back
        ? {
            shapes: [BODY_LONG, 'M68 30C70 24 130 24 132 30C136 62 118 84 100 88C82 84 64 62 68 30Z'],
            seams: ['M100 34L100 86', 'M52 176C82 180 118 180 148 176', 'M13 152L38 157', 'M187 152L162 157'],
          }
        : {
            shapes: [BODY_LONG, 'M68 36C62 4 138 4 132 36C124 52 112 58 100 60C88 58 76 52 68 36Z'],
            seams: ['M70 134L130 134L142 168L58 168Z', 'M52 176C82 180 118 180 148 176', 'M13 152L38 157', 'M187 152L162 157'],
            extra: (
              <>
                <path d="M80 32C80 14 120 14 120 32C114 44 106 49 100 50C94 49 86 44 80 32Z" fill="rgba(0,0,0,0.34)" />
                <path d="M91 49L89 86M109 49L112 92" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
              </>
            ),
          }
    case 'crew':
      return {
        shapes: [BODY_LONG],
        seams: [
          back ? 'M72 30C84 36 116 36 128 30' : 'M72 30C84 46 116 46 128 30',
          back ? 'M74 36C86 42 114 42 126 36' : 'M66 32C80 56 120 56 134 32',
          'M50 96L58 46',
          'M150 96L142 46',
          'M51 174C82 178 118 178 149 174',
          'M13 150L39 155',
          'M187 150L161 155',
        ],
      }
    case 'shirt':
      return back
        ? {
            shapes: [BODY_LONG],
            seams: ['M50 58C82 68 118 68 150 58', 'M100 66L100 190', 'M72 30C84 24 116 24 128 30', 'M13 152L38 157', 'M187 152L162 157'],
          }
        : {
            shapes: [BODY_LONG, 'M72 30L82 20L100 42L86 56Z', 'M128 30L118 20L100 42L114 56Z'],
            seams: ['M100 44L100 190', 'M108 46L108 190', 'M116 74L138 74L138 98L127 104L116 98Z', 'M13 152L38 157', 'M187 152L162 157'],
            extra: <>{[62, 88, 114, 140, 166].map((y) => dot(104, y, 2.2))}</>,
          }
    case 'chore':
    case 'overshirt':
      return back
        ? {
            shapes: [BODY_LONG],
            seams: ['M50 62C82 56 118 56 150 62', 'M100 60L100 190', 'M72 30C84 22 116 22 128 30', 'M51 180C82 184 118 184 149 180'],
          }
        : {
            shapes: [BODY_LONG, 'M72 30L80 19L98 46L80 52Z', 'M128 30L120 19L102 46L120 52Z'],
            seams: [
              'M100 46L100 190',
              'M62 72L88 72L88 100L62 100Z',
              ...(kind === 'chore'
                ? ['M58 134L90 134L90 170L58 170Z', 'M110 134L142 134L142 170L110 170Z']
                : ['M112 72L138 72L138 100L112 100Z', 'M51 180C82 184 118 184 149 180']),
              'M13 154L38 159',
              'M187 154L162 159',
            ],
            extra: <>{[68, 98, 128, 158].map((y) => dot(100, y, 3.2))}</>,
          }
    case 'bomber':
      return {
        shapes: [
          'M74 28C86 36 114 36 126 28L158 40C176 50 184 92 192 160L166 168L150 108L150 168L148 184C118 188 82 188 52 184L50 168L50 108L34 168L8 160C16 92 24 50 42 40Z',
        ],
        seams: [
          'M51 168C82 172 118 172 149 168',
          'M10 148L37 156',
          'M190 148L163 156',
          'M74 28C84 44 116 44 126 28',
          ...(back ? ['M58 58C86 66 114 66 142 58'] : ['M100 40L100 184', 'M64 120L76 150', 'M136 120L124 150']),
        ],
        extra: back ? null : <circle cx="100" cy="46" r="3" fill={ink} />,
      }
    case 'overcoat':
      return back
        ? {
            shapes: [BODY_COAT],
            seams: ['M100 34L100 218', 'M92 222L92 278', 'M100 218L92 222', 'M72 30C84 40 116 40 128 30'],
          }
        : {
            shapes: [BODY_COAT, 'M72 30L86 22L100 110L76 74L86 66L68 52Z', 'M128 30L114 22L100 110L124 74L114 66L132 52Z'],
            seams: ['M100 110L100 279', 'M54 176L82 170', 'M146 176L118 170', 'M12 184L34 188', 'M188 184L166 188'],
            extra: <>{[128, 166, 204].map((y) => dot(108, y, 3.6))}</>,
          }
    case 'cargo':
      return {
        shapes: [trousers(12, 16)],
        seams: back
          ? ['M56 27L144 27', 'M60 46L90 48L89 70L61 68Z', 'M140 46L110 48L111 70L139 68Z', 'M50 124L80 126L78 168L46 164Z', 'M150 124L120 126L122 168L154 164Z']
          : ['M56 27L144 27', 'M100 27L100 90', 'M60 30C62 44 56 54 50 58', 'M140 30C138 44 144 54 150 58', 'M45 118L77 122L74 166L40 162Z', 'M155 118L123 122L126 166L160 162Z', 'M45 130L77 134', 'M155 130L123 134'],
      }
    case 'pleated':
      return {
        shapes: [trousers(4, 2)],
        seams: back
          ? ['M56 28L144 28', 'M62 50L90 50', 'M138 50L110 50', 'M70 100L66 250', 'M130 100L134 250']
          : ['M56 28L144 28', 'M100 28L100 90', 'M78 30C79 70 70 170 65 250', 'M122 30C121 70 130 170 135 250', 'M60 30L52 62', 'M140 30L148 62'],
      }
    case 'jeans':
      return {
        shapes: [trousers(5, 6)],
        seams: back
          ? ['M56 28L144 28', 'M52 44L100 62L148 44', 'M62 66L90 70L88 98L76 106L63 96Z', 'M138 66L110 70L112 98L124 106L137 96Z']
          : ['M56 28L144 28', 'M100 28L100 90', 'M100 28C108 50 108 72 100 84', 'M60 28C62 50 74 60 90 60', 'M140 28C138 50 126 60 110 60', 'M46 240L96 243', 'M104 243L154 240'],
        extra: back ? null : (
          <>
            {dot(100, 20, 3.2)}
            {dot(88, 58, 1.6)}
            {dot(112, 58, 1.6)}
          </>
        ),
      }
    case 'fatigue':
      return {
        shapes: [trousers(14, 20)],
        seams: back
          ? ['M56 28L144 28', 'M60 48L90 48L90 80L60 80Z', 'M140 48L110 48L110 80L140 80Z', 'M36 230L76 233', 'M164 230L124 233']
          : ['M56 28L144 28', 'M100 28L100 90', 'M58 36L92 36L90 74L57 72Z', 'M142 36L108 36L110 74L143 72Z', 'M36 230L76 233', 'M164 230L124 233'],
      }
    case 'beanie':
      return {
        shapes: ['M54 100C50 30 150 30 146 100Z', 'M50 94C80 102 120 102 150 94L152 122C120 130 80 130 48 122Z'],
        seams: ['M100 48C96 70 96 86 98 97', 'M80 56C72 72 70 86 72 98', 'M120 56C128 72 130 86 128 98', ...[62, 74, 86, 98, 110, 122, 134].map((x) => `M${x} 103L${x} 122`)],
      }
    case 'cap':
      return back
        ? {
            shapes: ['M52 108C48 26 152 26 148 108C120 100 80 100 52 108Z'],
            seams: ['M100 45L100 103', 'M74 100C78 76 122 76 126 100', 'M76 101L124 101'],
          }
        : {
            shapes: ['M48 98C42 26 148 22 152 90C120 84 80 86 48 98Z', 'M48 98C80 84 130 82 186 98C190 108 180 114 170 112C130 100 90 100 48 98Z'],
            seams: ['M98 34C96 52 96 70 98 86', 'M98 34C74 46 66 66 66 91', 'M98 34C126 46 134 66 134 87'],
          }
    default:
      return { shapes: [] }
  }
}

/** One shoe in side view, toe to the left; heels when seen from behind. */
function shoe(kind: GarmentKind, item: Item, ink: string, back: boolean) {
  const sole = item.accent ?? '#d8cdb8'
  if (back) {
    return (
      <>
        {[62, 138].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M-30 40C-28 14 28 14 30 40L32 78L-32 78Z" fill={item.color} />
            <path d="M-34 78L34 78L32 94C20 98 -20 98 -32 94Z" fill={sole} />
            <path d="M0 24L0 76M-28 66C-10 72 10 72 28 66" stroke={ink} strokeWidth="1.2" fill="none" />
          </g>
        ))}
      </>
    )
  }
  if (kind === 'runner') {
    return (
      <>
        <path d="M14 70C16 54 34 52 52 46C70 38 80 22 96 18C104 26 120 30 132 22C148 14 168 18 172 34L180 72L14 80Z" fill={item.color} />
        <path d="M10 74C50 66 70 84 110 74C140 62 160 70 184 66C190 76 188 90 176 96C130 102 60 100 24 96C12 92 8 84 10 74Z" fill="#efede8" />
        <path d="M22 86C70 92 130 88 182 78" stroke={sole} strokeWidth="7" fill="none" />
        <path d="M60 60C90 66 118 52 140 26M118 70C136 58 156 56 176 58" stroke={sole} strokeWidth="5" fill="none" />
        <path d="M80 36L96 50M90 27L108 42M70 45L84 58" stroke={ink} strokeWidth="2" />
      </>
    )
  }
  if (kind === 'derby') {
    return (
      <>
        <path d="M12 78C12 62 40 60 70 50C90 42 100 28 118 28C132 34 150 34 166 28C178 38 182 62 182 82L12 84Z" fill={item.color} />
        <path d="M10 82L184 80L184 92L146 92L142 88L12 90Z" fill={sole} />
        <path d="M46 62C66 66 78 76 80 83M86 46C104 52 130 60 140 82M118 30C112 40 100 46 88 46" stroke={ink} strokeWidth="1.2" fill="none" />
        <path d="M96 40L108 50M106 34L118 45" stroke={sole} strokeWidth="2.4" />
      </>
    )
  }
  return (
    <>
      <path d="M14 74C16 60 36 58 62 50C82 44 92 30 110 30C124 40 142 38 164 32C176 42 180 58 180 76L14 80Z" fill={item.color} />
      <path d="M11 76L183 72C186 82 184 90 178 94L22 96C12 94 9 86 11 76Z" fill={sole} />
      <path d="M13 87L181 84" stroke="rgba(0,0,0,0.28)" strokeWidth="1.2" />
      <path d="M40 63C50 68 54 72 56 78M96 40C110 58 136 60 178 58" stroke={ink} strokeWidth="1.3" fill="none" />
      <path d="M84 44L98 54M93 37L108 49M76 50L88 60" stroke={sole} strokeWidth="2.2" />
    </>
  )
}

const isShoe = (k: GarmentKind) => k === 'skate' || k === 'runner' || k === 'derby'

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 115
}

const LIGHT = 'rgba(255,250,240,0.16)'
const SHADE = 'rgba(0,0,0,0.16)'
const NAP = 'rgba(255,250,240,0.09)'
const PIT = 'rgba(0,0,0,0.1)'

/** Weave and nap, as a repeating tile: cheaper and crisper than noise filters. */
const WEAVE: Record<Texture, { size: number; rotate?: number; tile: ReactNode }> = {
  twill: { size: 4, rotate: 38, tile: <rect width="1.1" height="4" fill={SHADE} /> },
  denim: {
    size: 5,
    rotate: -34,
    tile: (
      <>
        <rect width="1.4" height="5" fill={LIGHT} />
        <rect x="3" y="1" width="1" height="2" fill={LIGHT} />
      </>
    ),
  },
  cord: {
    size: 7,
    tile: (
      <>
        <rect width="2.6" height="7" fill={SHADE} />
        <rect x="3.4" width="1.2" height="7" fill={LIGHT} />
      </>
    ),
  },
  canvas: {
    size: 4,
    tile: (
      <>
        <rect width="4" height="1" fill={SHADE} />
        <rect width="1" height="4" fill={LIGHT} />
      </>
    ),
  },
  wool: {
    size: 7,
    tile: (
      <>
        <circle cx="1.2" cy="1.8" r="0.55" fill={NAP} />
        <circle cx="4.6" cy="0.9" r="0.45" fill={PIT} />
        <circle cx="5.8" cy="4.4" r="0.6" fill={NAP} />
        <circle cx="2.4" cy="5.6" r="0.5" fill={PIT} />
        <circle cx="3.6" cy="3.2" r="0.35" fill={NAP} />
      </>
    ),
  },
  fleece: {
    size: 5,
    tile: (
      <>
        <circle cx="1.2" cy="1.2" r="0.45" fill={NAP} />
        <circle cx="3.6" cy="3" r="0.45" fill={PIT} />
        <circle cx="1.8" cy="4.1" r="0.35" fill={PIT} />
      </>
    ),
  },
  jersey: { size: 3, tile: <rect width="1" height="3" fill="rgba(0,0,0,0.05)" /> },
  nylon: {
    size: 62,
    rotate: 24,
    tile: (
      <>
        <rect width="10" height="62" fill="rgba(255,255,255,0.05)" />
        <rect x="24" width="3" height="62" fill="rgba(255,255,255,0.07)" />
      </>
    ),
  },
  leather: { size: 70, rotate: -12, tile: <ellipse cx="24" cy="26" rx="20" ry="8" fill="rgba(255,240,225,0.13)" /> },
}

interface GarmentProps {
  item: Item
  view?: 'front' | 'back'
  /** Draw outerwear hanging open so the layer underneath shows. */
  open?: boolean
  shadow?: boolean
  className?: string
  /** Positioning when nested inside another SVG. */
  x?: number
  y?: number
  width?: number
  height?: number
  decorative?: boolean
  /** Shoes only: draw one, not the pair. */
  single?: boolean
}

export function Garment({ item, view = 'front', open, shadow, className, decorative, single, ...box }: GarmentProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [vw, vh] = BOX[item.kind]
  const back = view === 'back'
  const ink = isDark(item.color) ? 'rgba(255,248,235,0.26)' : 'rgba(31,30,40,0.3)'
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `${item.label}, ${view}` }
  const frame = { viewBox: `0 0 ${vw} ${vh}`, className, ...a11y, ...box }

  if (isShoe(item.kind)) {
    const one = shoe(item.kind, item, ink, back)
    return (
      <svg {...frame}>
        {shadow && <ellipse cx="102" cy="100" rx="88" ry="5" fill="rgba(60,50,60,0.13)" />}
        {back || single ? (
          one
        ) : (
          <>
            <g transform="translate(20 -8) scale(0.92)" style={{ filter: 'brightness(0.82)' }}>
              {one}
            </g>
            <g transform="translate(-4 9) scale(0.96)">{one}</g>
          </>
        )}
      </svg>
    )
  }

  const d = draw(item.kind, back, item, ink)
  const weave = WEAVE[item.texture]
  const [tex, light, clip, mask] = ['t', 'l', 'c', 'm'].map((p) => p + uid)

  return (
    <svg {...frame}>
      <defs>
        <pattern
          id={tex}
          width={weave.size}
          height={weave.size}
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${weave.rotate ?? 0})`}
        >
          {weave.tile}
        </pattern>
        <linearGradient id={light} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#fff6e8" stopOpacity="0.2" />
          <stop offset="0.42" stopColor="#fff6e8" stopOpacity="0" />
          <stop offset="1" stopColor="#14121c" stopOpacity="0.26" />
        </linearGradient>
        <clipPath id={clip}>
          {d.shapes.map((s, i) => (
            <path key={i} d={s} />
          ))}
        </clipPath>
        {open && (
          <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={vw} height={vh}>
            <rect width={vw} height={vh} fill="#fff" />
            <path d={`M78 20L122 20L112 ${vh}L88 ${vh}Z`} fill="#000" />
          </mask>
        )}
      </defs>
      {shadow && <ellipse cx="100" cy={vh - 6} rx="62" ry="4" fill="rgba(60,50,60,0.1)" />}
      <g mask={open ? `url(#${mask})` : undefined}>
        {d.shapes.map((s, i) => (
          <path key={i} d={s} fill={item.color} stroke={i ? ink : 'rgba(31,30,40,0.14)'} strokeWidth="0.9" strokeLinejoin="round" />
        ))}
        <g clipPath={`url(#${clip})`}>
          {item.kind === 'longsleeve' &&
            Array.from({ length: 11 }, (_, i) => <rect key={i} x="0" y={50 + i * 13} width="200" height="4.5" fill={item.accent} />)}
          <rect width={vw} height={vh} fill={`url(#${tex})`} />
          <rect width={vw} height={vh} fill={`url(#${light})`} />
          {/* A soft fold or two, so it reads as cloth rather than a shape. */}
          <path
            d={vh > 220 ? `M70 70C84 130 66 190 74 ${vh}M134 90C122 150 140 200 130 ${vh}` : 'M62 70C74 110 66 150 78 190M140 86C128 116 138 150 130 186'}
            stroke="rgba(20,16,30,0.07)"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        {d.seams?.map((s, i) => (
          <path key={i} d={s} fill="none" stroke={ink} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {d.extra}
      </g>
    </svg>
  )
}
