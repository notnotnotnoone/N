import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Check, ImagePlus, Upload, X } from 'lucide-react'
import { cn } from '../lib/utils'
import { Rings } from './Rings'

/**
 * Real photo dropzone for Intake.
 * Design and interaction pattern adapted from two 21st.dev components found
 * with `find` — Dropzone by GooseUI and File Upload with Preview by blocks.so
 * (both MIT) — then restyled to N's Fuji Morning tokens, type and copy:
 * counted drag depth, paste, image previews, validation shake, upload rows.
 */

interface UploadItem {
  key: string
  file: File
  preview: string
  status: 'uploading' | 'done' | 'error'
  error?: string
}

interface Props {
  onUpload: (file: File) => Promise<void>
  disabled?: boolean
  maxSize?: number
  maxFiles?: number
  className?: string
  /** Shorter once there are drafts to check. */
  compact?: boolean
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function hasFiles(event: React.DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes('Files')
}

export function PhotoDropzone({ onUpload, disabled = false, maxSize = 20 * 1024 * 1024, maxFiles = 40, className, compact }: Props) {
  const [items, setItems] = useState<UploadItem[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)
  const [errorTick, setErrorTick] = useState(0)
  const depth = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const errorId = useId()
  const hintId = useId()
  const itemsRef = useRef(items)
  useEffect(() => {
    itemsRef.current = items
  }, [items])

  const setError = (next: string[]) => {
    setErrors(next)
    if (next.length) setErrorTick((n) => n + 1)
  }

  const removeItem = useCallback((key: string) => {
    setItems((list) => {
      const found = list.find((i) => i.key === key)
      if (found) URL.revokeObjectURL(found.preview)
      return list.filter((i) => i.key !== key)
    })
  }, [])

  const addFiles = useCallback(
    (incoming: File[]) => {
      if (disabled) return
      const messages: string[] = []
      const valid: File[] = []
      for (const file of incoming) {
        if (!file.type.startsWith('image/')) {
          messages.push(`${file.name}: only image files can go in the Closet.`)
        } else if (file.size > maxSize) {
          messages.push(`${file.name} is larger than ${formatBytes(maxSize)}.`)
        } else {
          valid.push(file)
        }
      }
      const room = Math.max(0, maxFiles - itemsRef.current.filter((i) => i.status !== 'error').length)
      if (valid.length > room) messages.push(`You can add up to ${maxFiles} photos at once.`)
      setError(messages)

      const accepted = valid.slice(0, room)
      for (const file of accepted) {
        const key = `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`
        const item: UploadItem = { key, file, preview: URL.createObjectURL(file), status: 'uploading' }
        setItems((list) => [...list, item])
        onUpload(file)
          .then(() => {
            setItems((list) => list.map((i) => (i.key === key ? { ...i, status: 'done' } : i)))
            window.setTimeout(() => removeItem(key), 650)
          })
          .catch((err: Error) => {
            setItems((list) => list.map((i) => (i.key === key ? { ...i, status: 'error', error: err.message || 'Upload failed.' } : i)))
          })
      }
    },
    [disabled, maxFiles, maxSize, onUpload, removeItem],
  )

  useEffect(
    () => () => {
      for (const item of itemsRef.current) URL.revokeObjectURL(item.preview)
    },
    [],
  )

  useEffect(() => {
    if (!dragging) return
    const reset = () => {
      depth.current = 0
      setDragging(false)
    }
    window.addEventListener('drop', reset)
    window.addEventListener('dragend', reset)
    return () => {
      window.removeEventListener('drop', reset)
      window.removeEventListener('dragend', reset)
    }
  }, [dragging])

  const dropProps = {
    onDragEnter: (event: React.DragEvent<HTMLElement>) => {
      if (disabled || !hasFiles(event)) return
      event.preventDefault()
      depth.current += 1
      if (depth.current === 1) setDragging(true)
    },
    onDragOver: (event: React.DragEvent<HTMLElement>) => {
      if (disabled || !hasFiles(event)) return
      event.preventDefault()
      event.dataTransfer.dropEffect = 'copy'
    },
    onDragLeave: (event: React.DragEvent<HTMLElement>) => {
      if (disabled || !hasFiles(event)) return
      depth.current = Math.max(0, depth.current - 1)
      if (depth.current === 0) setDragging(false)
    },
    onDrop: (event: React.DragEvent<HTMLElement>) => {
      if (disabled || !hasFiles(event)) return
      event.preventDefault()
      depth.current = 0
      setDragging(false)
      const files = Array.from(event.dataTransfer.files)
      if (files.length) addFiles(files)
    },
  }

  const paste = (event: React.ClipboardEvent<HTMLElement>) => {
    if (disabled) return
    const files = Array.from(event.clipboardData.files)
    if (!files.length) return
    event.preventDefault()
    addFiles(files)
  }

  return (
    <div className={cn('w-full space-y-3', className)}>
      <style>{`
        @keyframes n-drop-enter { from { grid-template-rows: 0fr; } to { grid-template-rows: 1fr; } }
        @keyframes n-drop-leave { from { grid-template-rows: 1fr; } to { grid-template-rows: 0fr; } }
        @keyframes n-drop-shake { 0%,100% { transform: translateX(0); } 20%,60% { transform: translateX(-3px); } 40%,80% { transform: translateX(3px); } }
        @keyframes n-drop-sweep { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
        @media (prefers-reduced-motion: no-preference) {
          .n-drop-row { display: grid; grid-template-rows: 1fr; animation: n-drop-enter 240ms cubic-bezier(.2,0,0,1) backwards; }
          .n-drop-row > div { min-height: 0; overflow: hidden; }
          .n-drop-row[data-state="leaving"] { animation: n-drop-leave 200ms cubic-bezier(.2,0,0,1) forwards; }
          .n-drop-surface[data-error="1"] { animation: n-drop-shake 300ms; }
          .n-drop-surface[data-error="0"] { animation: n-drop-shake 300ms; }
          .n-drop-progress::after { content: ""; display: block; width: 40%; height: 100%; background: var(--ink-slate); animation: n-drop-sweep 1.2s ease-in-out infinite; }
        }
      `}</style>
      <label
        {...dropProps}
        onPaste={paste}
        data-error={errorTick ? errorTick % 2 : undefined}
        className={cn(
          'n-drop-surface group relative flex cursor-pointer',
          compact
            ? 'flex-wrap items-center gap-x-6 gap-y-2 rounded-full py-3 transition-colors duration-200'
            : 'min-h-[clamp(300px,44svh,460px)] flex-col items-center justify-center gap-4 px-[12%] text-center',
          compact && dragging && 'bg-mist-peach/60',
          disabled && 'cursor-not-allowed opacity-50',
          'has-[input:focus-visible]:outline-[1.5px] has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink-slate',
        )}
      >
        {!compact && <Rings lit={dragging} />}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          disabled={disabled}
          aria-label="Add clothing photos"
          aria-describedby={`${hintId}${errors.length ? ` ${errorId}` : ''}`}
          className="peer sr-only"
          onChange={(event) => {
            const picked = Array.from(event.target.files ?? [])
            event.target.value = ''
            if (picked.length) addFiles(picked)
          }}
        />
        <span
          data-dragging={dragging}
          className={cn(
            'n-drop-icon relative grid shrink-0 place-items-center rounded-full bg-ink-slate text-paper-garment transition-colors group-hover:bg-ink-primary',
            compact ? 'size-12' : 'size-16',
            dragging && 'bg-ink-primary',
          )}
        >
          {dragging ? <Upload className="size-6" strokeWidth={1.3} /> : <ImagePlus className="size-6" strokeWidth={1.3} />}
        </span>
        <span className={cn('voice relative tracking-[-0.02em]', compact ? 'text-[clamp(24px,2.3vw,34px)] leading-tight' : 'text-[clamp(32px,4.2vw,62px)] leading-none text-balance')}>{dragging ? 'Let go and I’ll take it from here' : 'Toss photos here, or choose them'}</span>
        <span id={hintId} className={cn('relative text-[15px] text-ink-muted', compact && 'lg:ml-auto')}>
          One or several pieces spaced apart per photo · images up to {formatBytes(maxSize)} · paste works too
        </span>
      </label>

      {errors.length > 0 && (
        <ul key={errorTick} id={errorId} role="alert" className="space-y-0.5 text-[14px] text-[#9b4a3c]">
          {errors.map((message, i) => (
            <li key={`${i}-${message}`}>{message}</li>
          ))}
        </ul>
      )}

      {items.length > 0 && (
        <ul className="space-y-0">
          {items.map((item) => (
            <li key={item.key} className="n-drop-row" data-state={item.status === 'done' ? 'leaving' : undefined}>
              <div>
                <div className="flex items-center gap-3 rounded-[3px] border border-hairline bg-paper-garment/70 p-2 pr-3">
                  <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[2px] bg-paper-ground">
                    <img src={item.preview} alt="" className="size-full object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{item.file.name}</span>
                    <span className="block text-[13px] text-ink-muted">
                      {formatBytes(item.file.size)}
                      {item.status === 'uploading' && ' · handing it over'}
                      {item.status === 'error' && ` · ${item.error}`}
                      {item.status === 'done' && ' · on the bench'}
                    </span>
                    {item.status === 'uploading' && <span className="n-drop-progress relative mt-1.5 block h-[2px] w-full overflow-hidden bg-hairline" />}
                  </span>
                  {item.status === 'done' && <Check className="size-4 text-ink-slate" strokeWidth={1.6} />}
                  {item.status !== 'uploading' && (
                    <button
                      type="button"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() => removeItem(item.key)}
                      className="p-1.5 text-ink-muted transition-colors hover:text-ink-primary"
                    >
                      <X className="size-3.5" strokeWidth={1.4} />
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
