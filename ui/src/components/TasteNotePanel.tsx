import { useEffect, useRef, useState } from 'react'
import { Plus, Undo2, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { Contour } from './Contour'
import { InlineEdit } from './InlineEdit'

export function TasteNotePanel() {
  const { tasteNote, setTasteNote } = useStore()
  const [adding, setAdding] = useState(false)
  // The newest line — typed here or added by Narvis in the chat — lands wet and dries.
  const [wet, setWet] = useState<number | null>(null)
  const [removed, setRemoved] = useState<{ line: string; index: number } | null>(null)
  const count = useRef(tasteNote.length)
  const undoTimer = useRef<number | null>(null)

  useEffect(() => {
    if (tasteNote.length > count.current) {
      setWet(tasteNote.length - 1)
      count.current = tasteNote.length
      const id = window.setTimeout(() => setWet(null), 1900)
      return () => window.clearTimeout(id)
    }
    count.current = tasteNote.length
  }, [tasteNote.length])

  useEffect(
    () => () => {
      if (undoTimer.current) window.clearTimeout(undoTimer.current)
    },
    [],
  )

  const removeLine = (index: number) => {
    const line = tasteNote[index]
    setTasteNote((note) => note.filter((_, j) => j !== index))
    setRemoved({ line, index })
    if (undoTimer.current) window.clearTimeout(undoTimer.current)
    undoTimer.current = window.setTimeout(() => setRemoved(null), 7000)
  }

  const restoreLine = () => {
    if (!removed) return
    setTasteNote((note) => {
      const next = [...note]
      next.splice(Math.min(removed.index, next.length), 0, removed.line)
      return next
    })
    setRemoved(null)
    if (undoTimer.current) window.clearTimeout(undoTimer.current)
  }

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
              onClick={() => removeLine(i)}
              className="mt-1 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <X className="size-3.5" strokeWidth={1.4} />
            </button>
          </li>
        ))}
      </ul>

      {removed && (
        <p role="status" className="flip-in mt-2 flex items-center gap-2 text-[12.5px] text-ink-muted">
          Line removed.
          <button type="button" onClick={restoreLine} className="inline-flex items-center gap-1 font-medium text-ink-slate transition-colors hover:text-ink-primary">
            <Undo2 className="size-3.5" strokeWidth={1.4} /> Put it back
          </button>
        </p>
      )}

      <button
        type="button"
        onClick={() => {
          setAdding(true)
          setTasteNote((note) => [...note, ''])
        }}
        className={`flex items-center gap-1.5 self-start text-[13px] text-ink-slate transition-colors hover:text-ink-primary ${removed ? 'mt-2' : 'mt-3'}`}
      >
        <Plus className="size-4" strokeWidth={1.4} /> Add a line
      </button>
    </section>
  )
}
