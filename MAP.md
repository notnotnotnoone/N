# MAP.md

What every file and folder owns, and how data flows. If something isn't on this map, add it or delete it. Entries marked _(planned)_ don't exist yet. Data flow below is still the plan; V0 runs on mock data only.

## Root
| Path | Owns |
|---|---|
| `CONSTITUTION.md` | The ideology: timeless principles behind every decision. No features, no plans. |
| `AGENTS.md` | Enforceable rules for every agent; puts the constitution into practice. |
| `CLAUDE.md` | Imports `AGENTS.md` for Claude Code. Nothing else. |
| `STATE.md` | Shared project notes: working now, current target, next up, deferred. |
| `MAP.md` | This file. |
| `README.md` | What this repo is, in a few lines, plus where to start reading. |
| `.gitignore` | Keeps personal data and secrets out of git. |

## Folders
| Path | Owns |
|---|---|
| `docs/SPEC.md` | The product spec: features, screens, phases, technical decisions, decision log, glossary. Changes as the product evolves. |
| `docs/plans/` | Detailed phase implementation plans (currently `v0-aesthetic-sandbox.md`). |
| `docs/origin/` | The founding Gemini transcript, read-only. History, not instructions. |
| `docs/roadmap/` | Offline visual highway roadmap (`index.html`), task board (`tasks.html`), and single-source-of-truth data (`roadmap.js`). |
| `scripts/` | Zero-dependency roadmap CLI (`roadmap.py`) and pre-commit validator (`check_roadmap.py`). |
| `prompts/` | **Protected.** Every model-facing prompt for Narvis and image work, as Markdown. Agents don't edit without approval. |
| `brain/` _(planned)_ | Brain Adapter, drivers (subscription proxy, OpenRouter API), tool definitions, prompt loader. No UI code. |
| `vault/` _(planned)_ | Code for reading and writing local storage. No AI logic. |
| `vault/data/` _(planned, git-ignored)_ | The user's actual closet: images, item descriptions, profile, Taste Note, ratings. |
| `ui/` | The web frontend: dashboard, closet, Daily Brief, cards, slider, popup, Freeform Cat. No direct model calls. |

## Inside `ui/`
Config and boilerplate: `index.html` (fonts), `package.json` + lockfile, `vite.config.ts`, `tsconfig*.json`, `.oxlintrc.json`, `.gitignore`, `public/favicon.svg`, `README.md`.

| Path (under `ui/src/`) | Owns |
|---|---|
| `main.tsx`, `App.tsx` | Entry point; header, view switching (`#/room`, `#/brief`, `#/intake`, `#/profile`) and in-memory state. |
| `lib/store.ts` | Shared mock state (closet, Taste Note, profile, today's outfit). |
| `lib/utils.ts` | Class-name helper. |
| `styles/tokens.css`, `styles/base.css` | Fuji Morning tokens; resets, grain, buttons, sheet, slider. |
| `fog/Landscape.tsx` | The one landscape behind the app: painted while Narvis greets, contour drawing otherwise. |
| `components/Contour.tsx` | The contour stroke used as divider, shelf and section mark. |
| `components/SunMark.tsx` | The small morning-sun mark used for today's chosen outfit. |
| `fog/PixelFogInput.tsx` | Voice/prompt bar with the ink-mist mound (ported from studio0). |
| `fog/FogVeil.tsx`, `fog/useFogSwap.ts` | Dissolve/condense wrapper, and the Swarm Rebuild swap (instant under reduced motion). |
| `mock/closet.ts`, `mock/narvis.ts`, `mock/profile.ts` | Fake closet and intake batch, canned Narvis lines and logic, fake profile. |
| `components/Garment.tsx`, `components/TryOnFigure.tsx` | Drawn garments; mock try-on. |
| `components/OutfitCard.tsx`, `components/RatingSlider.tsx` | Outfit plate; -50/+50 with "Got time to talk?". |
| `components/FreeformCat.tsx` | Docked chat panel. |
| `components/ItemDetailSheet.tsx` | Front/back, tailor's notes, "This is wrong". |
| `components/TasteNotePanel.tsx`, `components/InlineEdit.tsx` | Editable Taste Note; edit-in-place text. |
| `screens/` | `QuietRoom`, `DailyBrief`, `IntakeScreen`, `ProfileScreen`. |

## Data flow (planned)
```
photos ──▶ vault (raw) ──▶ brain: OpenRouter cleanup + three-level descriptions ──▶ vault (items)
                                                                                    │
Daily Brief: ui ──▶ brain (Brain Adapter + /prompts + vault context) ──▶ streamed outfits ──▶ ui cards
                                                       │
                                     OpenRouter try-on ──▶ card's swipe view
ratings: ui slider ──▶ vault (instant) ──[Got time to talk? yes]──▶ brain interview ──▶ vault Taste Note
```

## Stack
Confirmed for V0 (`ui/`): **Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion (`motion/react`) + Radix UI + Lucide**.

## Design records

| File | Owns |
|---|---|
| `PRODUCT.md` | Product facts and design commitments read by design tools. |
| `DESIGN.md` | The visual system as built. |
| `.impeccable/surfaces/` | Design brief and direction contract per surface. |
