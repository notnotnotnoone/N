import { useState } from 'react'
import { Check, RefreshCw } from 'lucide-react'
import { useStore } from '../lib/store'
import { api, type Draft } from '../lib/types'
import { Contour } from '../components/Contour'
import { FixSheet } from '../components/FixSheet'
import { ItemPhoto } from '../components/ItemPhoto'
import { PhotoDropzone } from '../components/PhotoDropzone'

export function IntakeScreen() {
  const { drafts, refresh, go } = useStore()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [fixId, setFixId] = useState<string | null>(null)

  const upload = async (file: File) => {
    const res = await fetch(`/api/intake?name=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      headers: { 'Content-Type': file.type || 'image/jpeg' },
      body: file,
    })
    if (!res.ok) {
      const body = await res.json().catch(() => null)
      throw new Error(body?.error || `Upload failed (${res.status})`)
    }
    await refresh()
  }

  const act = async (id: string, action: 'approve' | 'discard' | 'retry') => {
    setBusy(`${action}:${id}`)
    setError(null)
    try {
      await api(`/api/intake/${id}/${action}`, { method: 'POST' })
      await refresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const approveAll = async () => {
    const ready = drafts.filter((d) => d.status === 'ready')
    setBusy('approve:all')
    setError(null)
    try {
      for (const d of ready) await api(`/api/intake/${d.id}/approve`, { method: 'POST' })
      await refresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const ready = drafts.filter((d) => d.status === 'ready')
  const processing = drafts.filter((d) => d.status === 'processing')
  const fixing = drafts.find((d) => d.id === fixId) ?? null

  return (
    <div className="mx-auto max-w-[1360px] px-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-4">
        <div>
          <h1 className="voice text-[36px] leading-tight">
            {drafts.length === 0 ? 'Toss it on the bed. Snap. Next.' : 'Check my work.'}
          </h1>
          <p className="mt-1.5 max-w-[640px] text-[13px] leading-relaxed text-ink-muted">
            {drafts.length === 0
              ? 'One piece per photo, or several laid out apart — I’ll split them, remove the background, write the notes, and show you the result. Nothing joins your Closet until you approve it.'
              : 'If I misread a piece, hit “This is wrong” and tell me — I’ll look again and fix the notes. Nothing joins your Closet until you approve it.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {processing.length > 0 && (
            <span className="flex items-center gap-2 text-[12px] text-ink-muted" aria-live="polite">
              <RefreshCw className="size-3.5 animate-spin" strokeWidth={1.4} /> {processing.length} in the fog
            </span>
          )}
          {ready.length > 0 && (
            <button type="button" onClick={() => void approveAll()} disabled={!!busy} className="btn-ink">
              <Check className="size-4" strokeWidth={1.6} /> Approve all{' '}
              <span className="num text-[11px] opacity-70">{ready.length}</span>
            </button>
          )}
          {drafts.length === 0 && (
            <button type="button" onClick={() => go('room')} className="btn-line">
              Back to the closet
            </button>
          )}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-[3px] border border-[#c98e7f] bg-mist-peach/30 px-3 py-2 text-[12.5px] text-[#8c3f32]"
        >
          {error}
        </p>
      )}

      <div className="mt-7">
        <Contour lines={3} seed={2} className="mb-4" />
        <PhotoDropzone onUpload={upload} />
      </div>

      {drafts.length > 0 && (
        <section className="mt-8">
          <ul className="sheet grid grid-cols-1 px-2 py-3 sm:grid-cols-2 lg:grid-cols-4">
            {drafts.map((d, i) => (
              <DraftCard
                key={d.id}
                draft={d}
                index={i}
                busy={busy}
                onAct={act}
                onFix={() => setFixId(d.id)}
              />
            ))}
          </ul>
        </section>
      )}

      <FixSheet
        kind="intake"
        item={fixing}
        onClose={() => {
          setFixId(null)
          void refresh()
        }}
      />
    </div>
  )
}

function DraftCard({
  draft,
  index,
  busy,
  onAct,
  onFix,
}: {
  draft: Draft
  index: number
  busy: string | null
  onAct: (id: string, action: 'approve' | 'discard' | 'retry') => void
  onFix: () => void
}) {
  const isProcessing = draft.status === 'processing'
  const isError = draft.status === 'error'
  const isNotClothing = draft.status === 'not_clothing'
  const working = busy?.endsWith(`:${draft.id}`)

  return (
    <li className="flex flex-col px-3 pt-4 pb-3">
      <div className="flex items-center justify-between text-[11px] text-ink-muted">
        <span>
          {isProcessing && draft.split
            ? `Split ${draft.split.index + 1}/${draft.split.total}`
            : isNotClothing
              ? 'Intake'
              : draft.category}
        </span>
        <span>
          {isProcessing
            ? 'in the fog'
            : isError
              ? 'needs another try'
              : isNotClothing
                ? 'not clothing'
                : 'ready'}
        </span>
      </div>

      <div className="relative mt-1 grid h-52 place-items-center overflow-hidden rounded-[3px] bg-paper-garment/60 p-2">
        <ItemPhoto
          item={draft}
          kind="intake"
          file={isNotClothing ? draft.photos.raw : undefined}
          className={
            isProcessing
              ? 'opacity-45 saturate-50 blur-[1px] transition-all duration-700'
              : isNotClothing
                ? 'opacity-60 saturate-50'
                : ''
          }
        />
        {isProcessing && (
          <span className="voice absolute inset-x-0 bottom-3 text-center text-[13px] text-ink-muted italic">
            {draft.split ? 'Cleaning the piece and writing notes…' : 'Cleaning the photo and writing notes…'}
          </span>
        )}
      </div>

      <Contour lines={2} seed={index} className="mt-2" />
      <h2 className="voice mt-2 text-[19px] leading-tight">
        {isNotClothing ? 'That doesn’t look like clothing.' : draft.label}
      </h2>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
        {isProcessing ? (
          'The original photo is safe. Notes will appear when I’m done.'
        ) : isNotClothing ? (
          draft.error || 'That doesn’t look like a single piece of clothing. Try a photo of one garment on its own.'
        ) : isError ? (
          <span className="text-[#8c3f32]">{draft.error || 'Something went wrong while cleaning this photo.'}</span>
        ) : (
          <>
            {draft.spec.fit}. {draft.spec.fabric}.
          </>
        )}
      </p>

      {!isProcessing && !isError && !isNotClothing && (
        <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
          <span className="size-2 rounded-full border border-hairline" style={{ background: draft.color }} />
          {draft.colorName}
          {draft.split && (
            <span>
              · split {draft.split.index + 1}/{draft.split.total} of one photo
            </span>
          )}
        </div>
      )}

      <div className="mt-auto flex min-h-[38px] flex-wrap items-center gap-2 pt-3">
        {isProcessing ? (
          <span className="text-[12px] text-ink-muted">Wait a moment</span>
        ) : isError || isNotClothing ? (
          <>
            <button type="button" disabled={working} onClick={() => onAct(draft.id, 'retry')} className="btn-line">
              Try again
            </button>
            <button
              type="button"
              disabled={working}
              onClick={() => onAct(draft.id, 'discard')}
              className="text-[12px] text-ink-muted hover:text-ink-primary"
            >
              Discard
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={working} onClick={() => onAct(draft.id, 'approve')} className="btn-line">
              Approve
            </button>
            <button type="button" disabled={working} onClick={onFix} className="btn-line !px-3">
              This is wrong
            </button>
            <button
              type="button"
              disabled={working}
              onClick={() => onAct(draft.id, 'discard')}
              className="text-[12px] text-ink-muted hover:text-ink-primary"
            >
              Discard
            </button>
          </>
        )}
      </div>
    </li>
  )
}
