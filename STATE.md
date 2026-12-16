# STATE.md

The project's shared notes. Every agent reads this at the start of a session and updates it at the end.

_Last updated: 2026-12-16_

## Working now
- Founding transcript saved read-only at `docs/origin/`.
- `CONSTITUTION.md` (ideology), `docs/SPEC.md` (product spec), `AGENTS.md`, `MAP.md`, `STATE.md`, `README.md` (including AGY/Gemini-only 2.5-min cache-warm timer rule), and `docs/plans/v0-aesthetic-sandbox.md` (detailed V0 implementation plan) written.
- Visual highway roadmap initialized via `roadmap-gen` at `docs/roadmap/` (`index.html`, `tasks.html`, `roadmap.js`) with CLI & validator in `scripts/` (25 tasks across V0 → Spike 1 → Spike 2 → V1/Spike 3 → V2).
- V0 mock sandbox built in `ui/` (see Current target).
- `ui/` scaffolded with Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion (`motion/react`) + Radix UI + Lucide (`npm run build` passes cleanly).

## Current target
**Creator click-through of V0 (`0.1.0`).** The mock sandbox is built in `ui/` (branch `v0-aesthetic-sandbox`, not merged). All five build tasks are `unverified` until the creator has clicked through it.

Built: Quiet Room, Item Detail with "This is wrong", Intake dump-and-approve, Daily Brief Mode 1 and 2, try-on swap, -50/+50 slider with "Got time to talk?" and a 3-turn interview, Freeform Cat (swap, try-on, roast, why, note), Profile chat, Pixel Fog input and dissolve. Build and lint pass; a headless walk-through ran at 60 fps with no console errors.

**Restyle (2026-12-14, creator's picks):** one full-window Fuji painting greets on the Daily Brief, then settles; a faint ink-and-wash drawing of the same scene sits behind every other screen, with contour lines on top; only the mist moves, barely. See `DESIGN.md`.

**Look pass from the critique (2026-12-14):** the backdrop fades to paper under the right-hand text columns; "Wear this today" is a real button with a chosen state; Intake review is one closet-style shelf; the chat dock's suggestions are written lines, not pills; Profile uses the same fog input as elsewhere. Creator approved how far the mountain fades (keep it); the rest is unverified until they have looked. The critique's behaviour findings were left alone on purpose.

**Type, boldness and delight pass (2026-12-15, creator asked for "more delightful, a bit bolder, better typeset"):** display sizes raised across the app (Quiet Room welcome 66px, Daily Brief greeting 50px, Intake 56px, Item Detail 40px), voice and body type raised, the plan's five directions given plates 01–05 that match the outfit cards and Freeform Cat's "by number", and clothes, taste lines and spec values set in Newsreader where they are named. Small delights: the rating bead warms or cools with the score, the chosen outfit sheet lifts, Front/Back slides, primary arrows nudge, suggestion lines lean on hover, what you chose to wear condenses onto the Quiet Room, new Taste Note lines land wet, and a paper wash keeps the plan legible on short windows. Keyboard focus no longer scrolls the Taste Note or Profile lists sideways; unused font weights dropped. `DESIGN.md` updated. Unverified until the creator looks; behaviour and copy untouched.

**Delight pass (2026-12-16, creator asked to make the app "a lot more delightful"):** the room now notices the user. On the Daily Brief, mentioning rain turns the painting's sky to a cool wash and fine rain strokes (clipped to the sky, cleared by a dry context), and each direction shows a colour thread of its real pieces. Forming outfit cards carry their real title and colours instead of a blank plate. Chosen outfits warm the sheet, swap the check for a sun mark and leave a "Chosen today" ticket on the Quiet Room; hovering a closet piece surfaces its one-line `vibe`. Narvis's changes leave receipts: approval stamps land with a tilt, chat actions show a quiet receipt line, Profile answers and item corrections land under wet ink, and arguing about a colour repaints the swatch and garment. Waiting is narrated (Intake's three cleaning phases), Taste Note/Profile/direction deletes can be put back, Profile shows its 01/03 progress and ends with a Daily Brief button, and reduced motion swaps fog states instantly instead of holding a blank. `DESIGN.md` updated; build and lint pass.

Things to know:
- Garments are **drawn SVG stand-ins**, not photos. True fabric colour can only be judged once real photos arrive (Spike 1).
- All Narvis lines in `ui/src/mock/` are **placeholder voice** for the creator to rewrite. None are prompts.
- Refreshing the page resets everything. Dictation is faked (it "hears" a set phrase).
- No new dependencies were installed, so the plan's design-library shortlist step was skipped.

## Locked V0 Design Direction (2026-12-14)
- **Visual World:** `12/20 Fuji morning` (`contour bands`, `6.5%` lightness steps) — calm, warm, mystical, foggy morning painting (`#F4EAE2` → `#EBC8B8` → `#C8B7BE` → `#7989A7` → `#3F507B`). Warm alabaster ground behind clothes so fabric colors read truthfully.
- **Single Physics Law — Pixel Fog:** Fine warm-slate pixel fog that dissolves and re-assembles itself across the whole app: dictation (`GlyphMoundVoiceInput` from `C:\projects\products\studio0\src\components\ui\glyph-mound-voice-input.tsx` evolved to fine stipple/ink-mist dots, no hacker ASCII), Mode 2 outfit streaming, try-on reveal, and Swarm Rebuild mutations.
- **Narvis's Presence:** He *is* the app — zero avatars, zero chatbot icons. **Warm editorial serif** (`Newsreader` / `Instrument Serif`) for his voice, quiet sans for UI controls, tiny `JetBrains Mono` strictly for plate numbers (`01/05`), color stops, and `-50 / +50` scores.
- **Key Screen Decisions:**
  - **Dashboard ("The Quiet Room"):** greeting straight on the drawn mountain + one alabaster sheet for the Closet, garments resting on contour lines + editable inline **Taste Note** panel.
  - **Daily Brief Mode 1:** Fuji-morning contour horizon + Narvis serif greeting + 5 inline-editable direction cards + pixel-fog voice/prompt bar + one-click **Build Outfits**.
  - **Daily Brief Mode 2:** Tall gallery-plate Outfit Cards (`01/05`) with a thin left vertical **garment color-story swatch rail**, swipeable **garment stack ↔ virtual try-on**, Narvis's dry note, hairline **−50 / +50** horizon slider (cool slate ↔ warm peach) + instant inline *"Got time to talk?"* strip, and a **semi-traditional** docked **Freeform Cat** chat sidebar.
  - **Item Detail / Intake / Profile:** Split Item Detail with instant Front/Back flip, 4-row tailor spec, and inline *"This is wrong"* dispute strip; batch dump-and-approve Intake passing through pixel fog into paired Front+Back review cards with **Approve All**; conversational Profile onboarding with live right-hand Profile Card + reference photo slot.
- **Proposed V0 Stack:** Vite + React + TypeScript + Tailwind v4 + Motion (`motion/react`) in `ui/` (strictly zero direct AI calls).

## Next up
1. **Creator clicks through V0** and says what feels wrong (look, motion, voice).
2. Fix that pass, then mark the V0 tasks done and merge the branch.
3. **Pick the real name** and rename placeholders across all docs + `roadmap.js` in one pass.

## Open questions for the creator
- Real name for the app and the butler.

## Deferred (do not build yet)
- Everything in Spike 1–3 until V0 is done.
- V2 backlog: wardrobe gap analysis, shopping advice, outfit repeat memory, multi-pose reference photos, mobile.
