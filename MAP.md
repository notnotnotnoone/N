# MAP.md

What every file and folder owns, and how data flows. If something isn't on this map, add it or delete it.

## Root
| Path | Owns |
|---|---|
| `CONSTITUTION.md` | The ideology: timeless principles behind every decision. No features, no plans. |
| `AGENTS.md` | Enforceable rules for every agent; puts the constitution into practice. |
| `CLAUDE.md` | Imports `AGENTS.md` for Claude Code. Nothing else. |
| `CONTEXT.md` | Shared glossary: what N's project terms mean, and which words to avoid. |
| `STATE.md` | Shared project notes: working now, current target, next up, deferred. |
| `MAP.md` | This file. |
| `README.md` | What this repo is, in a few lines, plus where to start reading. |
| `THIRD_PARTY_NOTICES.md` | Credits and license notes for adapted open-source work. |
| `package.json`, `scripts/dev.mjs` | Root scripts: start local server + Vite UI together, run tests. |
| `.gitignore` | Keeps personal data and secrets out of git. |
| `.env.example` | Tracked list of config variables (no secrets). `.env` is git-ignored. |

## Folders
| Path | Owns |
|---|---|
| `docs/SPEC.md` | The product spec: features, screens, phases, technical decisions, decision log, glossary. |
| `docs/plans/` | Detailed phase plans (`v0-aesthetic-sandbox.md`, `spike1-narvis-brain.md`) and `spike1-prompt-drafts.md` (approved prompt record). |
| `docs/origin/` | The founding Gemini transcript, read-only. History, not instructions. |
| `docs/roadmap/` | Offline visual highway roadmap (`index.html`), task board (`tasks.html`), and single-source-of-truth data (`roadmap.js`). |
| `scripts/` | Roadmap CLI (`roadmap.py`), validator (`check_roadmap.py`), and dev runner (`dev.mjs`). |
| `prompts/` | **Protected.** Model-facing Markdown, approved by the creator: `narvis.md`, `daily-brief-directions.md`, `daily-brief-outfits.md`, `freeform-cat.md`, `item-description.md`, `image-cleanup.md`. |
| `server/` | Small local Node + TypeScript HTTP/SSE server on 127.0.0.1: uploads, JSON API, streams, `.env` loading. The one local door between `ui/`, `brain/` and `vault/`. |
| `brain/` | Brain Adapter, drivers, shared N tools, prompt loader, context builders. No UI code. |
| `vault/` | Plain-file local storage (`store.ts` + tests). No AI logic. |
| `vault/data/` _(git-ignored)_ | The person's real items, photos, drafts, profile, Taste Note, briefs, chats. |
| `ui/` | The web frontend: dashboard, closet, Daily Brief, cards, Freeform Cat. No direct model calls. |

## Inside `brain/`
| Path | Owns |
|---|---|
| `types.ts` | Shared Brain interop: prompts set, tool context, stream events, Brain interface. |
| `prompts.ts` | Loads approved Markdown from `/prompts`; fails clearly if one is missing. |
| `context.ts` | Builds plain-text context blocks for closet, profile, taste note, brief. |
| `tools.ts` | The four Spike 1 tools: `list_closet`, `get_item`, `get_brief`, `swap_outfit_item`; schemas + validation/execution. |
| `openrouter.ts` | OpenRouter driver: streaming chat, directions, outfits, vision description, image cleanup, tool loop. |
| `subscription.ts` | Subscription driver for Claude Code, Antigravity, OpenCode (in progress; selected by `BRAIN_DRIVER=subscription` + `HARNESS`). |

## Inside `vault/`
| Path | Owns |
|---|---|
| `store.ts` | Plain-file storage: item folders, intake drafts, approve/discard, empty profile/taste-note files, briefs/chats JSON, media path validation. |
| `store.test.ts` | Automated vault tests. |

## Inside `ui/src/`
| Path | Owns |
|---|---|
| `main.tsx`, `App.tsx` | Entry point; header, view switching (`#/room`, `#/brief`, `#/intake`, `#/profile`), loads real state from `/api/state`. |
| `lib/types.ts`, `lib/store.ts`, `lib/sse.ts` | API types, shared state context, SSE stream reader. |
| `lib/utils.ts` | Class-name helper. |
| `styles/tokens.css`, `styles/base.css` | Fuji Morning tokens; resets, grain, buttons, sheet, slider. |
| `fog/Landscape.tsx` | The one landscape behind the app: painted while Narvis greets, contour drawing otherwise. |
| `fog/PixelFogInput.tsx`, `fog/FogVeil.tsx`, `fog/useFogSwap.ts` | Voice/prompt bar, dissolve/condense wrapper, Swarm Rebuild swap. |
| `components/ItemPhoto.tsx` | Renders real vault photos (cleaned or original). |
| `components/PhotoDropzone.tsx` | Real upload dropzone with drag depth, paste, validation, previews and animated rows (21st.dev-inspired, N-themed). |
| `components/OutfitCard.tsx` | Real outfit card: plate number, color rail, real garment stacks, note, choose-for-today. Try-on/rating parked. |
| `components/FreeformCat.tsx` | Docked chat panel wired to real streaming chat. |
| `components/ItemDetailSheet.tsx` | Real photo sheet with cleaned/original toggle, tailor notes; "This is wrong" parked. |
| `components/TasteNotePanel.tsx` | Read-only real vault note; editing arrives in Spike 2. |
| `components/Contour.tsx`, `components/InlineEdit.tsx` | Shared contour line and inline editor. |
| `screens/QuietRoom.tsx` | Real Closet grid + filters + today's chosen outfit + empty state. |
| `screens/IntakeScreen.tsx` | Real upload → cleaning → review → approve/discard/retry flow. |
| `screens/DailyBrief.tsx` | Real Mode 1 directions + Mode 2 streaming real outfits + Freeform Cat. |
| `screens/ProfileScreen.tsx` | Parked Spike 1 state showing real empty vault fields. |
| `components/Garment.tsx`, `TryOnFigure.tsx`, `RatingSlider.tsx`, `mock/*` | Old V0 mock fixtures kept for reference; not used on the real path. |

## Data flow (current)
```
photo upload ─▶ server ─▶ vault draft ─▶ OpenRouter image cleanup + vision description ─▶ review ─▶ Approve ─▶ vault item
Daily Brief: ui ─▶ server ─▶ brain (Brain Adapter + /prompts + vault context + N tools) ─▶ streamed directions/outfits ─▶ ui cards
Freeform Cat: ui ─▶ server ─▶ brain chat + tools ─▶ vault brief + SSE brief updates ─▶ ui cards
```

## Stack
Root: plain Node 22 + TypeScript type stripping, zero runtime dependencies; `.env` config.
UI: **Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion (`motion/react`) + Radix UI + Lucide**.
