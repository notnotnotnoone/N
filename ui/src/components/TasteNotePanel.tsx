import { useStore } from '../lib/store'
import { Contour } from './Contour'

/** The real vault note, read-only in Spike 1. Editing arrives in Spike 2. */
export function TasteNotePanel({ className }: { className?: string }) {
  const { tasteNote } = useStore()
  const lines = tasteNote
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  return (
    <section className={`flex min-h-0 flex-col pt-12 ${className ?? ''}`}>
      <h2 className="voice text-[22px] leading-tight">Taste Note</h2>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
        What I’ve learned. Editing turns on with memory in Spike 2.
      </p>

      {lines.length === 0 ? (
        <div className="mt-5 flex flex-1 items-start">
          <p className="voice max-w-[260px] text-[15px] leading-snug text-ink-muted italic">
            Nothing written yet. A blank page is a fine place to start.
          </p>
        </div>
      ) : (
        <ul className="mt-4 min-h-0 flex-1 overflow-y-auto">
          {lines.map((line, i) => (
            <li key={i} className="relative pt-2 pb-4">
              <Contour seed={i + 1} className="pointer-events-none absolute inset-x-0 bottom-0" />
              <p className="voice text-[15.5px] leading-snug">{line}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
