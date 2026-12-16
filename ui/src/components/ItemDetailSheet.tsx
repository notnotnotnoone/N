import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import type { Item } from '../lib/types'
import { Contour } from './Contour'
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
          className="sheet-panel fixed top-0 right-0 bottom-0 z-50 grid w-[min(940px,100vw)] grid-cols-1 overflow-y-auto border-l border-hairline-strong bg-paper-ground outline-none md:grid-cols-[1.05fr_1fr]"
        >
          {item && <Sheet key={item.id} item={item} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Sheet({ item }: { item: Item }) {
  const views = ['cleaned', 'original'] as const
  const [view, setView] = useState<'cleaned' | 'original'>('cleaned')
  const hasOriginal = !!item.photos.raw

  return (
    <>
      <div className="relative flex min-h-[420px] flex-col bg-paper-garment">
        <div className="grid min-h-0 flex-1 place-items-center p-10">
          <ItemPhoto
            item={item}
            kind="items"
            file={view === 'cleaned' ? (item.photos.cleaned ?? item.photos.raw) : item.photos.raw}
            className="h-full max-h-[560px] w-full"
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
                className={`rounded-full px-3.5 py-1.5 text-[12px] capitalize ${
                  view === v ? 'bg-ink-primary text-paper-garment' : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                {v === 'cleaned' ? 'Cleaned' : 'Original photo'}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col p-9">
        <div className="flex items-start justify-between gap-4">
          <Dialog.Title className="voice text-[34px] leading-[1.12] text-balance">{item.label}</Dialog.Title>
          <Dialog.Close aria-label="Close" className="-mr-2 p-2 text-ink-muted hover:text-ink-primary">
            <X className="size-4" strokeWidth={1.4} />
          </Dialog.Close>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <span className="size-4 rounded-full border border-hairline-strong" style={{ background: item.color }} />
          <span className="text-[13px]">{item.colorName}</span>
          <span className="num text-[11px] text-ink-muted">{item.color}</span>
        </div>

        <dl className="mt-6">
          {ROWS.map(([key, name], i) => (
            <div key={key}>
              <Contour seed={i} />
              <div className="grid grid-cols-[132px_1fr] gap-4 py-2.5">
                <dt className="label pt-1">{name}</dt>
                <dd className="voice text-[16px] leading-snug">{item.spec[key]}</dd>
              </div>
            </div>
          ))}
          <Contour lines={3} seed={1} />
        </dl>

        <div className="mt-6">
          <button type="button" disabled className="btn-line opacity-50">
            This is wrong
          </button>
          <p className="mt-2 text-[12px] text-ink-muted">Correcting an item with Narvis arrives in Spike 2.</p>
        </div>
      </div>
    </>
  )
}
