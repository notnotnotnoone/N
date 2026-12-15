import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { Contour } from './Contour'
import { InlineEdit } from './InlineEdit'

export function TasteNotePanel({ className }: { className?: string }) {
  const { tasteNote, setTasteNote } = useStore()
  const [fresh, setFresh] = useState(false)

  return (
    <section className={`flex min-h-0 flex-col pt-12 ${className ?? ''}`}>
      <h2 className="voice text-[22px] leading-tight">Taste Note</h2>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">What I’ve learned. Edit it; it’s about you.</p>

      <ul className="mt-4 min-h-0 flex-1 overflow-y-auto">
        {tasteNote.map((line, i) => (
          <li key={i} className="group relative flex items-start gap-2 pt-2 pb-4">
            <Contour seed={i + 1} className="pointer-events-none absolute inset-x-0 bottom-0" />
            <InlineEdit
              label={`Taste note line ${i + 1}`}
              value={line}
              placeholder="Write it in plain words"
              autoFocus={fresh && i === tasteNote.length - 1 && line === ''}
              onChange={(v) => setTasteNote((note) => note.map((l, j) => (j === i ? v : l)))}
              className="voice text-[15.5px] leading-snug"
            />
            <button
              type="button"
              aria-label={`Delete “${line}”`}
              onClick={() => setTasteNote((note) => note.filter((_, j) => j !== i))}
              className="mt-0.5 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <X className="size-3.5" strokeWidth={1.4} />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => {
          setFresh(true)
          setTasteNote((note) => [...note, ''])
        }}
        className="mt-3 flex items-center gap-1.5 self-start text-[12.5px] text-ink-slate hover:text-ink-primary"
      >
        <Plus className="size-3.5" strokeWidth={1.4} /> Add a line
      </button>
    </section>
  )
}
