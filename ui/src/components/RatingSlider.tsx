import { useState } from 'react'

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0')

/**
 * −50 to +50 on a hairline horizon: cool slate to warm peach. Recording is
 * instant and local. Only "Yes" ever reaches Narvis.
 */
export function RatingSlider({ label, onTalk }: { label: string; onTalk: (score: number) => void }) {
  const [score, setScore] = useState(0)
  const [state, setState] = useState<'idle' | 'asking' | 'logged' | 'talking'>('idle')

  const release = () => setState('asking')
  const at = score + 50

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="num text-[10px] text-ink-muted">−50</span>
        <div className="relative flex-1">
          <div aria-hidden className="pointer-events-none absolute inset-x-2 top-1/2">
            <div className="h-px bg-[linear-gradient(90deg,#3f507b,#7989a7_30%,#c8b7be_50%,#e2ab92_80%,#dd9a7d)]" />
            <div className="absolute -top-[5px] left-1/2 h-[11px] w-px bg-ink-muted/60" />
            {/* The stretch between zero and the bead. */}
            <div
              className="absolute -top-px h-[3px] rounded-full"
              style={{
                left: `${Math.min(50, at)}%`,
                width: `${Math.abs(score)}%`,
                background: score < 0 ? 'var(--ink-slate)' : '#dd9a7d',
              }}
            />
          </div>
          <input
            type="range"
            min={-50}
            max={50}
            value={score}
            aria-label={`Rate ${label}`}
            aria-valuetext={signed(score)}
            className="horizon-range relative"
            onChange={(e) => {
              setScore(Number(e.target.value))
              setState('idle')
            }}
            onPointerUp={release}
            onKeyUp={(e) => /Arrow|Page|Home|End/.test(e.key) && release()}
          />
        </div>
        <span className="num text-[10px] text-ink-muted">+50</span>
        <output
          className="num w-8 text-right text-[13px] font-medium"
          style={{ color: score < 0 ? 'var(--ink-slate)' : score > 0 ? 'var(--ink-warm)' : undefined }}
        >{signed(score)}</output>
      </div>

      <div className="flex h-8 items-center justify-between gap-2 text-[12px]" aria-live="polite">
        {state === 'asking' && (
          <>
            <span className="voice flip-in text-[15px] italic">Got time to talk?</span>
            <span className="flex gap-1.5">
              <button
                type="button"
                className="btn-line !py-1"
                onClick={() => {
                  setState('talking')
                  onTalk(score)
                }}
              >
                Yes
              </button>
              <button type="button" className="btn-line !py-1" onClick={() => setState('logged')}>
                No
              </button>
            </span>
          </>
        )}
        {state === 'logged' && <span className="text-ink-muted">Logged {signed(score)}. Nothing else happens.</span>}
        {state === 'talking' && <span className="text-ink-muted">Over in the chat.</span>}
      </div>
    </div>
  )
}
