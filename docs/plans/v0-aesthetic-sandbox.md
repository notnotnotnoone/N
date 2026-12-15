# V0 Implementation Plan: The Aesthetic Sandbox (`0.1.0`)

_Last updated: 2026-12-14_  
_Phase: `0.1.0` (V0 — 100% mock data, zero real AI calls)_  
_Guiding docs: [CONSTITUTION.md](../../CONSTITUTION.md), [docs/SPEC.md](../SPEC.md), [STATE.md](../../STATE.md), [MAP.md](../../MAP.md)_

---

## 1. Goal & Done Criteria

Build the **complete desktop web frontend on 100% believable mock data** so the creator can click through every screen of the product and feel unmistakable taste before a single real model call or backend layer is wired.

**Done when:**
- Every screen in [docs/SPEC.md](../SPEC.md) §4.6 is interactive, responsive, and instant:
  1. **Dashboard ("The Quiet Room")** — painted Fuji-morning greeting hero, Hairline Gallery Closet grid with instant category filters, `+ Add pieces`, editable inline Taste Note panel.
  2. **Item Detail + "This is wrong"** — split sheet, instant Front/Back flip, 4-row vivid tailor spec, inline Narvis dispute strip.
  3. **Intake / Dump-and-Approve** — batch drop zone → Pixel Fog cleanup transition → paired Front/Back review cards → one-click `Approve All`.
  4. **Daily Brief Mode 1 & Mode 2 + Freeform Cat** — Fuji-morning contour horizon + Narvis greeting + 5 editable style directions + Pixel Fog voice/prompt bar → streaming tall Outfit Plates (left color-story swatch rail, swipeable garment stack ↔ try-on, Narvis note, hairline `−50 / +50` slider + instant inline *"Got time to talk?"* strip) + semi-traditional docked Freeform Cat sidebar.
  5. **Profile Onboarding Chat** — semi-traditional Narvis conversation + live editable Profile Card (build, contexts, anti-goals) + full-body reference photo slot.
- All deterministic interactions (slider, popup, front/back flip, category filter, card swipe, Approve) have **0ms model wait**.
- No `brain/`, `vault/`, or `/prompts` code is touched in V0.

---

## 2. Locked Visual & Interaction Direction

### 2.1 Palette & Atmosphere: `12/20 Fuji morning` (`contour bands`)
A calm, warm, mystical, foggy morning painting — zero hacker/terminal vibe, zero SaaS purple glow, zero glassmorphism.

| Token | Value | Role |
|---|---|---|
| `--paper-ground` | `#F4EAE2` | Primary warm rag-paper canvas |
| `--paper-garment` | `#F7F1EB` | Clean alabaster behind cut-out clothes so real fabric colors read truthfully |
| `--mist-peach` | `#EBC8B8` | Upper dawn contour band & positive (`+50`) slider warmth |
| `--mist-mauve` | `#C8B7BE` | Mid-horizon atmospheric transition band |
| `--mist-slate` | `#7989A7` | Mid-slate fog particles, secondary borders, quiet metadata |
| `--ink-slate` | `#3F507B` | Deep slate ink, primary contour accent, negative (`−50`) slider coolness |
| `--ink-primary` | `#1F2633` | Crisp readable body & editorial text |
| `--ink-muted` | `#6A707C` | Secondary labels and subtle captions |
| `--hairline` | `rgba(63, 80, 123, 0.14)` | `1px` warm-stone/slate gallery grid borders |

- **Contour bands:** Smooth organic SVG/CSS topographic bands stepping at ~`6.5%` lightness with whisper-thin `1px` luminous contour hairlines and ultra-subtle paper grain. Used on the **horizon/header and Mode 1 greeting backdrop**; fades cleanly to `#F7F1EB` behind garments.

### 2.2 Typography (Narvis *is* the App — Zero Avatars)
- **Narvis's Voice (greetings, curator notes, replies):** Warm Editorial Serif (`Newsreader` or `Instrument Serif`) — calm, human, unmistakably *not* a chatbot.
- **UI Controls & Labels:** Clean quiet sans (`Inter` or `Plus Jakarta Sans`).
- **Numbers & Spec Metadata only:** Tiny `JetBrains Mono` strictly for plate indices (`01/05`), color-stop hexes, item counts, and `−50 / +50` scores.

### 2.3 Single Physics Law: **Pixel Fog**
One unified motion metaphor across the entire app — fine warm-slate stipple/ink-mist particles (`#3F507B` / `#7989A7`) that drift, dissolve, and re-assemble into crisp clarity:
1. **Dictation / Voice Input:** Ported from `C:\projects\products\studio0\src\components\ui\glyph-mound-voice-input.tsx`, evolved from hacker ASCII to **fine ink-mist dots** (`variant="dots"` refined for warm paper). Lives *only* inside the Narvis Voice/Prompt Bar (Daily Brief Mode 1 + Freeform Cat). Completely still at rest; swells gently when listening/thinking; words launch out on bezier arcs and settle into typography.
2. **Outfit Streaming (Mode 2):** Outfit plates enter as drifting pixel fog that coalesces into the crisp garment stack.
3. **Virtual Try-On Reveal:** Swipe-side of an outfit card breathes as soft living pixel fog while "rendering", then condenses into the try-on view.
4. **Swarm Rebuild:** When Freeform Cat swaps a garment or Mode 1 regenerates directions from new context, the replaced element dissolves into pixel fog and re-assembles into the new state.

---

## 3. Stack & Flat File Layout (`ui/` Only)

- **Stack:** `Vite` + `React 19` + `TypeScript` + `Tailwind CSS v4` + `Motion` (`motion/react`) + `lucide-react` (ultra-thin stroke icons only).
- **Strict boundary:** `ui/` contains **zero** direct AI SDK calls, **zero** API keys, and **zero** backend logic.

```text
ui/
  index.html                  # Google Fonts (Newsreader, Inter, JetBrains Mono)
  package.json
  vite.config.ts
  src/
    main.tsx
    App.tsx                   # Top-level view switcher (Quiet Room, Daily Brief, Intake, Profile)
    styles/
      tokens.css              # Fuji morning color stops, typography, hairlines, grain
      base.css                # Clean resets, subtle paper grain, selection styles
    fog/
      ContourHorizon.tsx      # Painted Fuji-morning SVG/CSS contour bands backdrop
      PixelFogInput.tsx       # Evolved GlyphMoundVoiceInput (stipple ink-mist dots, no hacker ASCII)
      FogVeil.tsx             # Reusable dissolve/re-assemble pixel-fog wrapper (streaming, try-on, Swarm Rebuild)
    mock/
      closet.ts               # 14-16 believable garments (3-level notes, front/back visuals, color stops)
      narvis.ts               # Dry, deadpan Narvis scripts (Mode 1, Mode 2, Freeform Cat actions, disputes, interviews)
      profile.ts              # Initial Profile (build, contexts, anti-goals, reference photo placeholder) + Taste Note
    components/
      RatingSlider.tsx        # Hairline -50/+50 horizon slider + instant inline "Got time to talk?" strip
      OutfitCard.tsx          # Gallery plate (01/05), left garment color-story rail, swipeable stack <-> try-on
      FreeformCat.tsx         # Semi-traditional docked chat panel + PixelFogInput bar
      ItemDetailSheet.tsx     # Split modal: instant Front/Back flip, 4-row tailor spec, inline "This is wrong"
      TasteNotePanel.tsx      # Inline-editable plain-English Taste Note card
    screens/
      QuietRoom.tsx           # Dashboard bento: Fuji greeting hero + Hairline Gallery Closet + Taste Note
      DailyBrief.tsx          # Mode 1 (5 editable directions) -> Mode 2 (streaming OutfitCards + FreeformCat)
      IntakeScreen.tsx        # Dump-and-approve batch drop -> Pixel Fog -> paired Front/Back review -> Approve All
      ProfileScreen.tsx       # Conversational onboarding chat + live editable Profile Card + reference photo
```

---

## 4. Step 0 Before Coding: Design Library MCP Element Hunt

Before scaffolding `ui/`, use the newly connected **2 design library MCPs** to scout high-craft primitives and motion patterns that fit `12/20 Fuji morning`:
- **Look for:**
  1. Tactile custom range/horizon slider (for the `−50 / +50` center-zero bead).
  2. Smooth swipeable / flippable gallery card (for Garment Stack ↔ Try-On and Front ↔ Back).
  3. Crisp slide-over sheet / dialog (for Item Detail).
  4. Clean animated tabs / category filter pills (for Closet filtering & Mode 1 direction chips).
  5. Subtle grain / topographic contour / stipple canvas helpers.
- **Hard reject list (Constitution Article X):**
  - No neon glows, purple SaaS gradients, glassmorphism blur cards, animated mesh rainbow blobs, or floating 3D pricing tables.
  - No terminal/hacker ASCII characters.
- Present a short curated shortlist (3–5 picks max) for creator sign-off before installing.

---

## 5. Build Sequence (Mapped to Roadmap `0.1.0`)

1. **`choose-frontend-stack`** — Confirm Vite + React + TS + Tailwind v4 + Motion, scaffold `ui/`, record stack in `STATE.md` and `MAP.md`.
2. **`component-buffet-design-system`** — Wire `tokens.css` (Fuji morning), `ContourHorizon.tsx`, port `GlyphMoundVoiceInput` into `PixelFogInput.tsx` (stipple mist), build `FogVeil.tsx`, and author the believable `mock/` closet & deadpan Narvis dataset.
3. **`v0-dashboard-closet-item-detail`** — Build `QuietRoom.tsx` (painted greeting hero + Hairline Gallery Grid + instant category filters + `TasteNotePanel.tsx`) and `ItemDetailSheet.tsx` (instant Front/Back flip, 4-row tailor notes, inline *"This is wrong"* mock argument).
4. **`v0-intake-and-profile-chat`** — Build `IntakeScreen.tsx` (batch drop → pixel fog → timestamp-paired Front/Back review cards → `Approve All`) and `ProfileScreen.tsx` (semi-traditional Narvis chat + live editable Profile Card + reference photo slot).
5. **`v0-daily-brief-cards-feedback`** — Build `DailyBrief.tsx` (Mode 1 horizon + 5 inline-editable directions + `PixelFogInput` → Mode 2 streaming `OutfitCard.tsx` with left color-story swatch rail + swipeable stack/try-on + `RatingSlider.tsx` with instant inline *"Got time to talk?"* + mock 3–5 turn diagnostic interview + semi-traditional `FreeformCat.tsx` with mock tool actions).
6. **`v0-swarm-rebuild-motion`** — Polish Pixel Fog transitions across Mode 1 regeneration, Mode 2 streaming, try-on reveal, and Freeform Cat jacket-swap Swarm Rebuild; walk through the full click-through flow with the creator for `0.1.0` verification.

---

## 6. Verification Checklist (Before Marking `0.1.0` Ready)

- [ ] `npm run build` inside `ui/` passes cleanly with zero TypeScript or CSS errors.
- [ ] Every deterministic action (slider drag, *"Got time to talk?"* inline unfold, Front/Back flip, category filter, card swipe, Approve) responds instantaneously.
- [ ] Garment photos/plates sit on clean warm alabaster (`#F7F1EB`) with zero color-distorting overlays or moiré patterns.
- [ ] Zero avatars, zero sycophantic mock copy, zero neon/glassmorphism chrome.
- [ ] Creator clicks through the full loop in the browser and confirms it feels like a calm, warm, high-taste daily product.
