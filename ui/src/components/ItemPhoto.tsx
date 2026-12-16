import { mediaUrl, type Draft, type Item } from '../lib/types'
import { cn } from '../lib/utils'

/** The real cleaned (or original) photo of a garment. */
export function ItemPhoto({
  item,
  file,
  kind = 'items',
  className,
  alt,
}: {
  item: Item | Draft
  file?: string
  kind?: 'items' | 'intake'
  className?: string
  alt?: string
}) {
  const chosen = file ?? item.photos.cleaned ?? item.photos.raw
  return (
    <img
      src={mediaUrl(kind, item.id, chosen)}
      alt={alt ?? item.label}
      loading="lazy"
      draggable={false}
      className={cn('h-full w-full object-contain select-none', className)}
    />
  )
}
