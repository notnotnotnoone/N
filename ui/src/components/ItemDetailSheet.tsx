import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { MessageCircle, X } from 'lucide-react'
import type { Item } from '../lib/types'
import { api } from '../lib/types'
import { cleanBackgroundInBrowser } from '../lib/bgRemove'
import { useStore } from '../lib/store'
import { Contour } from './Contour'
import { FixSheet } from './FixSheet'
import { ItemPhoto } from './ItemPhoto'

const ROWS: [keyof Item['spec'], string][] = [
  ['fit', 'Fit'],
  ['fabric', 'Fabric'],
  ['color', 'True colour'],
  ['vibe', 'Vibe and condition'],
]

export function ItemDetailSheet({ item, onClose }: { item: Item | undefined; onClose: () => void }) {
  return (
    <Dialog.Root open={!!item} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-40 bg-ink-primary/25" />
        <Dialog.Content
          aria-describedby={undefined}
          className="sheet-panel fixed top-0 right-0 bottom-0 z-50 grid w-[min(1120px,100vw)] grid-cols-1 overflow-y-auto border-l border-hairline-strong bg-paper-ground outline-none md:grid-cols-[1.05fr_1fr]"
        >
          {item && <Sheet key={item.id} item={item} onClose={onClose} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Sheet({ item, onClose }: { item: Item; onClose: () => void }) {
  const { refresh } = useStore()
  const views = ['cleaned', 'original'] as const
  const [view, setView] = useState<'cleaned' | 'original'>('cleaned')
  const [fixOpen, setFixOpen] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [cleaning, setCleaning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hasOriginal = !!item.photos.raw

  const remove = async () => {
    setRemoving(true)
    setError(null)
    try {
      await api(`/api/items/${item.id}/delete`, { method: 'POST' })
      await refresh()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setRemoving(false)
    }
  }

  const cleanBg = async () => {
    setCleaning(true)
    setError(null)
    try {
      await cleanBackgroundInBrowser('items', item.id, item.photos.raw)
      await refresh()
      setView('cleaned')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setCleaning(false)
    }
  }

  return (
    <>
      <div className="relative flex min-h-[420px] flex-col bg-paper-garment">
        <div className="grid min-h-0 flex-1 place-items-center p-10">
          <ItemPhoto
            item={item}
            kind="items"
            file={view === 'cleaned' ? (item.photos.cleaned ?? item.photos.raw) : item.photos.raw}
            className="h-full max-h-[680px] w-full"
          />
        </div>
        {hasOriginal && item.photos.cleaned && (
          <div className="flex justify-center gap-1 pb-6" role="tablist" aria-label="Photo">
            {views.map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={`rounded-full px-3.5 py-1.5 text-[14px] capitalize ${
                  view === v ? 'bg-ink-primary text-paper-garment' : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                {v === 'cleaned' ? 'Cleaned' : 'Original photo'}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-11">
        <div className="flex items-start justify-between gap-4">
          <Dialog.Title className="voice text-[clamp(34px,3.4vw,48px)] leading-[1.05] tracking-[-0.015em] text-balance">{item.label}</Dialog.Title>
          <Dialog.Close aria-label="Close" className="-mr-2 p-2 text-ink-muted hover:text-ink-primary">
            <X className="size-4" strokeWidth={1.4} />
          </Dialog.Close>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <span className="size-4 rounded-full border border-hairline-strong" style={{ background: item.color }} />
          <span className="text-[15px]">{item.colorName}</span>
          <span className="num text-[13px] text-ink-muted">{item.color}</span>
          <span className="text-[14px] text-ink-muted">· {item.category}</span>
        </div>

        <dl className="mt-6">
          {ROWS.map(([key, name], i) => (
            <div key={key}>
              <Contour seed={i} />
              <div className="grid grid-cols-[150px_1fr] gap-4 py-3.5">
                <dt className="label pt-1">{name}</dt>
                <dd className="voice text-[20px] leading-snug">{item.spec[key]}</dd>
              </div>
            </div>
          ))}
          <Contour lines={3} seed={1} />
        </dl>

        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setFixOpen(true)} className="btn-line">
              <MessageCircle className="size-3.5" strokeWidth={1.4} /> This is wrong
            </button>
            <button type="button" onClick={() => void cleanBg()} disabled={cleaning} className="btn-line disabled:opacity-50">
              {cleaning ? 'Cleaning…' : item.photos.cleaned ? 'Re-clean background' : 'Clean background'}
            </button>
          </div>
          <p className="mt-2 max-w-[42ch] text-[14px] leading-relaxed text-ink-muted">
            Tell Narvis what’s off. It looks at the real photos, pushes back if it disagrees, and fixes the notes.
          </p>

          <div className="mt-5 border-t border-hairline pt-4">
            {confirmRemove ? (
              <div className="rounded-[3px] border border-[#c98e7f]/60 bg-mist-peach/20 px-3.5 py-3">
                <p className="text-[15px] leading-relaxed">
                  Remove <span className="voice italic">{item.label}</span> from your Closet? Its photos and notes are
                  deleted from the vault.
                </p>
                {error && (
                  <p role="alert" className="mt-2 text-[14px] text-[#8c3f32]">
                    {error}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void remove()}
                    disabled={removing}
                    className="btn-ink !px-4 !py-1.5 disabled:opacity-50"
                  >
                    {removing ? 'Removing…' : 'Remove piece'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRemove(false)
                      setError(null)
                    }}
                    disabled={removing}
                    className="btn-line !py-1.5"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="text-[14px] text-ink-muted underline decoration-hairline-strong underline-offset-4 transition-colors hover:text-[#9a4f33]"
              >
                Remove from Closet
              </button>
            )}
          </div>
        </div>
      </div>

      {fixOpen && (
        <FixSheet
          kind="items"
          item={item}
          onClose={() => {
            setFixOpen(false)
            void refresh()
          }}
        />
      )}
    </>
  )
}
