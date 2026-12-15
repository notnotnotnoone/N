# STATE.md

The project's shared notes. Every agent reads this at the start of a session and updates it at the end.

_Last updated: 2026-12-14_

## Working now
- Founding transcript saved read-only at `docs/origin/`.
- `CONSTITUTION.md` (ideology), `docs/SPEC.md` (product spec), `AGENTS.md`, `MAP.md`, `STATE.md`, `README.md` (including AGY/Gemini-only 2.5-min cache-warm timer rule), and `docs/plans/v0-aesthetic-sandbox.md` (detailed V0 implementation plan) written.
- Visual highway roadmap initialized via `roadmap-gen` at `docs/roadmap/` (`index.html`, `tasks.html`, `roadmap.js`) with CLI & validator in `scripts/` (25 tasks across V0 → Spike 1 → Spike 2 → V1/Spike 3 → V2).
- `ui/` scaffolded with Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion (`motion/react`) + Radix UI + Lucide (`npm run build` passes cleanly).

## Current target
**Build V0 (`0.1.0`, the 100% mock-data aesthetic sandbox)** following `docs/plans/v0-aesthetic-sandbox.md`: next up is `component-buffet-design-system` (Fuji Morning tokens, `ContourHorizon.tsx`, `PixelFogInput.tsx` ported from `GlyphMoundVoiceInput`, `FogVeil.tsx`, and believable `mock/` dataset). Real name ("N" / "Narvis" placeholders) can be swapped in one pass whenever it clicks.

## Locked V0 Design Direction (2026-12-14)
- **Visual World:** `12/20 Fuji morning` (`contour bands`, `6.5%` lightness steps) — calm, warm, mystical, foggy morning painting (`#F4EAE2` → `#EBC8B8` → `#C8B7BE` → `#7989A7` → `#3F507B`). Warm alabaster ground behind clothes so fabric colors read truthfully.
- **Single Physics Law — Pixel Fog:** Fine warm-slate pixel fog that dissolves and re-assembles itself across the whole app: dictation (`GlyphMoundVoiceInput` from `C:\projects\products\studio0\src\components\ui\glyph-mound-voice-input.tsx` evolved to fine stipple/ink-mist dots, no hacker ASCII), Mode 2 outfit streaming, try-on reveal, and Swarm Rebuild mutations.
- **Narvis's Presence:** He *is* the app — zero avatars, zero chatbot icons. **Warm editorial serif** (`Newsreader` / `Instrument Serif`) for his voice, quiet sans for UI controls, tiny `JetBrains Mono` strictly for plate numbers (`01/05`), color stops, and `-50 / +50` scores.
- **Key Screen Decisions:**
  - **Dashboard ("The Quiet Room"):** Daily-use bento — painted Fuji-morning greeting window + **Hairline Gallery Grid** (`1px` warm stone borders) for the Closet + editable inline **Taste Note** panel.
  - **Daily Brief Mode 1:** Fuji-morning contour horizon + Narvis serif greeting + 5 inline-editable direction cards + pixel-fog voice/prompt bar + one-click **Build Outfits**.
  - **Daily Brief Mode 2:** Tall gallery-plate Outfit Cards (`01/05`) with a thin left vertical **garment color-story swatch rail**, swipeable **garment stack ↔ virtual try-on**, Narvis's dry note, hairline **−50 / +50** horizon slider (cool slate ↔ warm peach) + instant inline *"Got time to talk?"* strip, and a **semi-traditional** docked **Freeform Cat** chat sidebar.
  - **Item Detail / Intake / Profile:** Split Item Detail with instant Front/Back flip, 4-row tailor spec, and inline *"This is wrong"* dispute strip; batch dump-and-approve Intake passing through pixel fog into paired Front+Back review cards with **Approve All**; conversational Profile onboarding with live right-hand Profile Card + reference photo slot.
- **Proposed V0 Stack:** Vite + React + TypeScript + Tailwind v4 + Motion (`motion/react`) in `ui/` (strictly zero direct AI calls).

## Next up
1. **Build Fuji Morning tokens, Pixel Fog engine (porting `GlyphMoundVoiceInput`), and believable mock closet dataset** (`component-buffet-design-system`).
2. **Build V0 screens in order:** Dashboard/Closet/Item Detail → Intake & Profile → Daily Brief Mode 1 & 2 + Slider/Popup + Freeform Cat → Swarm Rebuild pass.
3. **Pick the real name** (whenever it clicks) and rename placeholders across all docs + `roadmap.js` in one pass.

## Open questions for the creator
- Real name for the app and the butler.

## Deferred (do not build yet)
- Everything in Spike 1–3 until V0 is done.
- V2 backlog: wardrobe gap analysis, shopping advice, outfit repeat memory, multi-pose reference photos, mobile.
