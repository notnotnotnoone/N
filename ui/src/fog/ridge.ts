/** Shapes shared by the painting and the direction ridges. All are drawn 1440 wide. */
export const W = 1440

/** Smooth line through evenly spaced heights, optionally closed down to `floor`. */
export function ridge(ys: number[], floor?: number) {
  const step = W / (ys.length - 1)
  let d = `M0 ${ys[0]}`
  for (let i = 1; i < ys.length; i++) {
    const x = i * step
    d += `C${x - step / 2} ${ys[i - 1]} ${x - step / 2} ${ys[i]} ${x} ${ys[i]}`
  }
  return floor === undefined ? d : `${d}L${W} ${floor}L0 ${floor}Z`
}

export const shift = (ys: number[], by: number) => ys.map((y) => y + by)

export const hash = (n: number) => {
  const s = Math.sin(n * 91.17) * 43758.5453
  return s - Math.floor(s)
}

/** Little conifers standing along a ridge, in loose stands. */
export function conifers(ys: number[], count: number, seed: number, size: number) {
  return Array.from({ length: count }, (_, i) => {
    const stand = Math.floor(i / 11)
    const x = hash(stand + seed) * W + (hash(i + seed) - 0.5) * 110
    const along = (Math.min(W, Math.max(0, x)) / W) * (ys.length - 1)
    const k = Math.min(ys.length - 2, Math.floor(along))
    const t = along - k
    const y = ys[k] + (ys[k + 1] - ys[k]) * t * t * (3 - 2 * t) + 3
    const h = size * (0.5 + hash(i + 40) * 0.9)
    return `M${x.toFixed(1)} ${(y - h).toFixed(1)}l${(h * 0.24).toFixed(1)} ${h.toFixed(1)}h${(-h * 0.48).toFixed(1)}Z`
  }).join('')
}
