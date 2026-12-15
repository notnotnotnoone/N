import { useId } from 'react'
import type { Item } from '../mock/closet'
import { Garment } from './Garment'

/** Mock try-on: the real pieces on a plain figure. No flattering light, no cinched waist. */
export function TryOnFigure({ pieces, className }: { pieces: Item[]; className?: string }) {
  const by = (category: Item['category']) => pieces.find((p) => p.category === category)
  const top = by('Tops')
  const outer = by('Outerwear')
  const bottom = by('Bottoms')
  const shoes = by('Shoes')
  const hat = by('Extras')
  const skin = '#c49c84'
  const torso = useId().replace(/[^a-zA-Z0-9]/g, '')

  return (
    <svg viewBox="0 0 240 540" className={className} role="img" aria-label="Mock try-on of this outfit">
      <ellipse cx="120" cy="515" rx="80" ry="7" fill="rgba(60,50,60,0.14)" />
      {/* Head and hands */}
      <path d="M109 80L131 80L133 112L107 112Z" fill={skin} />
      <ellipse cx="120" cy="62" rx="22" ry="27" fill={skin} />
      <path d="M96 66C90 30 112 24 126 29C146 30 148 48 143 66C140 50 134 44 124 45C112 46 102 52 101 56C99 60 99 70 96 66Z" fill="#3a302c" />
      <ellipse cx="45" cy="247" rx="8" ry="13" fill={skin} />
      <ellipse cx="195" cy="247" rx="8" ry="13" fill={skin} />

      {bottom && <Garment item={bottom} x={18} y={232} width={204} height={265} decorative />}
      <clipPath id={torso}>
        <rect x="69" y="60" width="102" height="230" />
      </clipPath>
      {top && (
        <g clipPath={outer ? `url(#${torso})` : undefined}>
          <Garment item={top} x={20} y={72} width={200} height={200} decorative />
        </g>
      )}
      {outer && <Garment item={outer} open x={13} y={68} width={214} height={outer.kind === 'overcoat' ? 310 : 214} decorative />}
      {shoes && (
        <>
          <Garment item={shoes} single x={46} y={470} width={78} height={43} decorative />
          <g transform="translate(240 0) scale(-1 1)">
            <Garment item={shoes} single x={46} y={470} width={78} height={43} decorative />
          </g>
        </>
      )}
      {hat && <Garment item={hat} x={86} y={22} width={68} height={48} decorative />}
    </svg>
  )
}
