import { useState } from 'react'

/**
 * 1–100 outfit rating, visual only for now (scores are reserved for the
 * permanent-memory update). Interaction idea from GooseUI Range Slider found
 * via 21st.dev's find tool: a hairline track and a bead, restyled for Fuji Morning.
 */
export function OutfitSlider({ label, defaultValue = 50 }: { label: string; defaultValue?: number }) {
  const [value, setValue] = useState(defaultValue)
  const [active, setActive] = useState(false)
  const pct = ((value - 1) / 99) * 100

  return (
    <div title="Ratings will be remembered in a later update.">
      <div className="flex items-baseline justify-between">
        <span className="label">How’s this fit?</span>
        <span className="voice text-[30px] leading-none tabular-nums">{value}</span>
      </div>
      <div className="relative mt-1.5 flex h-7 items-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-hairline-strong/55"
        >
          <div className="absolute inset-y-0 left-0 rounded-full bg-ink-slate" style={{ width: `${pct}%` }} />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 size-5 rounded-full border-[1.5px] border-ink-slate bg-paper-garment shadow-[0_1px_4px_rgba(31,38,51,0.22)] transition-transform duration-150"
          style={{
            left: `${pct}%`,
            transform: `translate(-50%, -50%) scale(${active ? 1.18 : 1})`,
          }}
        />
        <input
          type="range"
          min={1}
          max={100}
          step={1}
          value={value}
          aria-label={`Rate ${label} from 1 to 100`}
          aria-valuetext={`${value} out of 100`}
          onChange={(e) => setValue(Number(e.target.value))}
          onPointerDown={() => setActive(true)}
          onPointerUp={() => setActive(false)}
          onPointerLeave={() => setActive(false)}
          onFocus={() => setActive(true)}
          onBlur={() => setActive(false)}
          className="relative z-10 h-7 w-full cursor-pointer appearance-none rounded-full bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ink-slate/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-garment [&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:w-7 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-moz-range-track]:h-7 [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-7 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-transparent"
        />
      </div>
    </div>
  )
}
