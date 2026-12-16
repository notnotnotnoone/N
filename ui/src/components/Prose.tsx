import type { ReactNode } from 'react'

const TOKEN = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g

/** Render *italic* and **bold** lightly inside Narvis's plain prose. */
export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let key = 0
  let m: RegExpExecArray | null
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) {
      out.push(
        <strong key={key++} className="font-medium">
          {tok.slice(2, -2)}
        </strong>,
      )
    } else {
      out.push(<em key={key++}>{tok.slice(1, -1)}</em>)
    }
    last = m.index + tok.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}
