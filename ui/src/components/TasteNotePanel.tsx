import { useEffect, useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { Contour } from './Contour'
import { InlineEdit } from './InlineEdit'

export function TasteNotePanel() {
  const { tasteNote, setTasteNote } = useStore()
  const [adding, setAdding] = useState(false)
  // The newest line — typed here or added by Narvis in the chat — lands wet and dries.
  const [wet, setWet] = useState<number | null>(null)
  const count = useRef(tasteNote.length)

  useEffect(() => {
    if (tasteNote.length > count.current) {
      setWet(tasteNote.length - 1)
      count.current = tasteNote.length
      const id = window.setTimeout(() => setWet(null), 1900)
      return () => window.clearTimeout(id)
    }
    count.current = tasteNote.length
  }, [tasteNote.length])

  return (
    <section className="flex min-h-0 flex-col pt-12">
      <h2 className="voice text-[24px] leading-tight tracking-[-0.012em]">Taste Note</h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">What I’ve learned. Edit it; it’s about you.</p>

      <ul className="mt-4 min-h-0 flex-1 overflow-y-auto">
        {tasteNote.map((line, i) => (
          <li
            key={i}
            className={`group relative flex items-start gap-2 rounded-[3px] pt-2.5 pb-4 ${wet === i ? 'fresh-ink' : ''}`}
          >
            <Contour seed={i + 1} className="pointer-events-none absolute inset-x-0 bottom-0" />
            <InlineEdit
              label={`Taste note line ${i + 1}`}
              value={line}
              placeholder="Write it in plain words"
              autoFocus={adding && i === tasteNote.length - 1 && line === ''}
              onChange={(v) => setTasteNote((note) => note.map((l, j) => (j === i ? v : l)))}
              className="voice min-w-0 flex-1 text-[16.5px] leading-[1.32] tracking-[-0.004em]"
            />
            <button
              type="button"
              aria-label={`Delete “${line}”`}
              onClick={() => setTasteNote((note) => note.filter((_, j) => j !== i))}
              className="mt-1 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <X className="size-3.5" strokeWidth={1.4} />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => {
          setAdding(true)
          setTasteNote((note) => [...note, ''])
        }}
        className="mt-3 flex items-center gap-1.5 self-start text-[13px] text-ink-slate transition-colors hover:text-ink-primary"
      >
        <Plus className="size-4" strokeWidth={1.4} /> Add a line
      </button>
    </section>
  )
}
