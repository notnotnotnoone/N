import { useState } from 'react'
import { Check, RefreshCw } from 'lucide-react'
import { useStore } from '../lib/store'
import { api, type Draft } from '../lib/types'
import { cleanBackgroundInBrowser } from '../lib/bgRemove'
import { FixSheet } from '../components/FixSheet'
import { ItemPhoto } from '../components/ItemPhoto'
import { Paper } from '../components/Paper'
import { PhotoDropzone } from '../components/PhotoDropzone'
import { HillLine } from '../components/Shelf'
import { cn } from '../lib/utils'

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

  const act = async (id: string, action: 'approve' | 'discard' | 'retry' | 'clean') => {
    setBusy(`${action}:${id}`)
    setError(null)
    try {
      if (action === 'clean') {
        const draft = drafts.find((d) => d.id === id)
        if (!draft) throw new Error('Draft not found.')
        await cleanBackgroundInBrowser('intake', draft.id, draft.photos.raw)
      } else {
        await api(`/api/intake/${id}/${action}`, { method: 'POST' })
      }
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

  const empty = drafts.length === 0

  return (
    <>
      <div
        className={cn(
          'mx-auto max-w-[1360px] px-4 pt-[clamp(20px,5svh,64px)] sm:px-8',
          empty ? 'pb-[clamp(110px,15svh,190px)]' : 'pb-[clamp(96px,12svh,150px)]',
        )}
      >
        <h1
          className={cn(
            'voice',
            empty ? 'text-[min(15vw,clamp(52px,11.4svh,112px))]' : 'text-[min(13.4vw,clamp(50px,12.6svh,118px))]',
            'leading-[0.92] tracking-[-0.04em]',
          )}
        >
          {empty ? (
            <>
              Toss it <br />
              on the bed. <br />
              Snap. Next.
            </>
          ) : (
            'Check my work.'
          )}
        </h1>
        {!empty && (
          <p className="mt-5 max-w-[33em] text-[17px] leading-relaxed text-pretty text-ink-primary/90">
            If I misread a piece, hit “This is wrong” and tell me — I’ll look again and fix the notes. Nothing joins your
            Closet until you approve it.
          </p>
        )}
        {(processing.length > 0 || ready.length > 0) && (
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            {ready.length > 0 && (
              <button type="button" onClick={() => void approveAll()} disabled={!!busy} className="btn-ink !px-7 !py-3.5 !text-[16px]">
                <Check className="size-[18px]" strokeWidth={1.6} /> Approve all{' '}
                <span className="text-[14px] tabular-nums opacity-75">{ready.length}</span>
              </button>
            )}
            {processing.length > 0 && (
              <span className="flex items-center gap-2 text-[15px] text-ink-primary/90" aria-live="polite">
                <RefreshCw className="size-3.5 animate-spin" strokeWidth={1.4} /> {processing.length} in the fog
              </span>
            )}
          </div>
        )}
      </div>

      <Paper className="min-h-[60svh]">
        <div className={cn('mx-auto max-w-[1360px] px-4 sm:px-8', empty ? 'pt-6 pb-24' : 'pt-4')}>
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-[3px] border border-[#c98e7f] bg-mist-peach/30 px-3 py-2 text-[14px] text-[#8c3f32]"
            >
              {error}
            </p>
          )}

          <PhotoDropzone onUpload={upload} compact={!empty} />

          {empty && (
            <div className="mt-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
              <p className="max-w-[36em] text-[17px] leading-relaxed text-pretty text-ink-primary/85">
                One piece per photo, or several laid out apart — I’ll split them, write the notes, and show you the
                result. Clean the background in-browser if you want, or keep the original.
              </p>
              <button type="button" onClick={() => go('room')} className="btn-line">
                Back to the closet
              </button>
            </div>
          )}
        </div>

        {!empty && (
          <ul className="space-y-[clamp(36px,4.5vw,72px)] pt-8 pb-28">
            {drafts.map((d, i) => (
              <DraftRow key={d.id} draft={d} flip={i % 2 === 1} busy={busy} onAct={act} onFix={() => setFixId(d.id)} />
            ))}
          </ul>
        )}
      </Paper>

      <FixSheet
        kind="intake"
        item={fixing}
        onClose={() => {
          setFixId(null)
          void refresh()
        }}
      />
    </>
  )
}

/**
 * One piece to check, across the whole window: the clothes on the left, what I
 * think it is beside them, and the buttons in the same place on every row, so a
 * batch can be approved without hunting.
 */
function DraftRow({
  draft,
  flip,
  busy,
  onAct,
  onFix,
}: {
  draft: Draft
  flip: boolean
  busy: string | null
  onAct: (id: string, action: 'approve' | 'discard' | 'retry' | 'clean') => void
  onFix: () => void
}) {
  const isProcessing = draft.status === 'processing'
  const isError = draft.status === 'error'
  const isNotClothing = draft.status === 'not_clothing'
  const isReady = !isProcessing && !isError && !isNotClothing
  const working = busy?.endsWith(`:${draft.id}`)
  const small = isReady && (draft.category === 'Shoes' || draft.category === 'Extras')

  return (
    <li className="relative pb-[60px]">
      <HillLine lines={3} className={cn('absolute inset-x-0 bottom-0', flip && '-scale-x-100')} />
      <div className="relative mx-auto grid max-w-[1360px] gap-x-[clamp(28px,4.4vw,72px)] gap-y-6 px-4 sm:px-8 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:grid-cols-[minmax(0,4fr)_minmax(0,5.4fr)_212px]">
        <div
          className={cn(
            'relative self-end md:row-span-2 md:-mb-[36px] lg:row-span-1',
            small ? 'h-[clamp(190px,20vw,290px)]' : 'h-[clamp(260px,27vw,390px)]',
          )}
        >
          <ItemPhoto
            item={draft}
            kind="intake"
            file={isNotClothing ? draft.photos.raw : undefined}
            className={cn(
              'object-bottom',
              isProcessing && 'opacity-45 saturate-50 blur-[1px] transition-all duration-700',
              isNotClothing && 'opacity-60 saturate-50',
            )}
          />
        </div>

        <div className="self-center">
          <h2 className="voice text-[clamp(36px,4.6vw,72px)] leading-[0.96] tracking-[-0.03em] text-balance">
            {isNotClothing ? 'That doesn’t look like clothing.' : draft.label}
          </h2>
          <p className="mt-4 max-w-[34em] text-[17px] leading-relaxed text-ink-primary/80">
            {isProcessing ? (
              <>
                {draft.split ? 'Cleaning the piece and writing notes…' : 'Cleaning the photo and writing notes…'} The original
                photo is safe. Notes will appear when I’m done.
              </>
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
          <p className="mt-3 flex flex-wrap items-center gap-x-2.5 text-[15px] text-ink-muted">
            {isReady && (
              <>
                <span aria-hidden className="size-3 rounded-full border border-hairline-strong" style={{ background: draft.color }} />
                <span>
                  {draft.colorName} · {draft.category}
                  {draft.split && ` · split ${draft.split.index + 1}/${draft.split.total} of one photo`}
                </span>
              </>
            )}
            {isProcessing && (draft.split ? `Split ${draft.split.index + 1}/${draft.split.total} · in the fog` : 'In the fog')}
            {isError && 'Needs another try'}
          </p>
        </div>

        {isProcessing ? (
          <p className="self-center text-[15px] text-ink-muted md:col-start-2 lg:col-start-3">Wait a moment</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2 self-center md:col-start-2 lg:col-start-3 lg:flex-col lg:items-stretch lg:gap-2.5 [&>button]:justify-center">
            {isReady ? (
              <>
                <button type="button" disabled={working} onClick={() => onAct(draft.id, 'approve')} className="btn-ink !py-3.5 !text-[16px]">
                  Approve
                </button>
                <button type="button" disabled={working} onClick={onFix} className="btn-line !py-2.5 !text-[15px]">
                  This is wrong
                </button>
                <button type="button" disabled={working} onClick={() => onAct(draft.id, 'clean')} className="btn-line !py-2.5 !text-[15px]">
                  {busy === `clean:${draft.id}` ? 'Cleaning…' : draft.photos.cleaned ? 'Re-clean' : 'Clean background'}
                </button>
              </>
            ) : (
              <button type="button" disabled={working} onClick={() => onAct(draft.id, 'retry')} className="btn-line !py-3 !text-[15px]">
                Try again
              </button>
            )}
            <button
              type="button"
              disabled={working}
              onClick={() => onAct(draft.id, 'discard')}
              className="min-h-11 px-3 text-[15px] text-ink-muted hover:text-ink-primary"
            >
              Discard
            </button>
          </div>
        )}
      </div>
    </li>
  )
}
