import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

interface Props {
  open: boolean
  devUnlocked: boolean
  onClose: () => void
  onUnlockDev: () => void
  onOpenDev: () => void
}

export function SettingsModal({ open, devUnlocked, onClose, onUnlockDev, onOpenDev }: Props) {
  const [taps, setTaps] = useState(0)

  useEffect(() => {
    if (!open) setTaps(0)
  }, [open])

  if (!open) return null

  const handleSecretTap = () => {
    if (devUnlocked) {
      onClose()
      onOpenDev()
      return
    }
    const next = taps + 1
    setTaps(next)
    if (next >= 5) {
      setTaps(0)
      onUnlockDev()
      onClose()
      onOpenDev()
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-ink-primary/20 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-ink-primary/10 bg-[#f6f3ed] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="voice text-[20px] text-ink-primary">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-full p-1.5 text-ink-muted hover:bg-ink-primary/5 hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
          App preferences and appearance controls will live here as N grows.
        </p>

        {devUnlocked && (
          <div className="mt-5 flex items-center justify-between rounded-xl border border-ink-primary/10 bg-white/60 px-4 py-3">
            <div>
              <p className="text-[13px] font-medium text-ink-primary">Developer Mode</p>
              <p className="text-[12px] text-ink-muted">Dev Vault, state resets &amp; Model Playground</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose()
                onOpenDev()
              }}
              className="btn-line text-[12px]"
            >
              Open Drawer
            </button>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-ink-primary/10 pt-3">
          <button
            type="button"
            onClick={handleSecretTap}
            title="N local build"
            className="cursor-default select-none text-[11px] text-ink-muted/60 transition hover:text-ink-muted"
          >
            N · local build{!devUnlocked && taps > 1 ? ` (${5 - taps})` : ''}
          </button>
          <span className="text-[11px] text-ink-muted/50">Ctrl+Shift+D</span>
        </div>
      </div>
    </div>
  )
}
