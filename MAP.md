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
| `THIRD_PARTY_NOTICES.md` | Credits and license notes for 21st.dev component references and adapted open-source work. |
| `package.json`, `scripts/dev.mjs` | Root scripts: start local server + Vite UI together, run tests. |
| `.gitignore` | Keeps personal data and secrets out of git. |
| `.env.example` | Tracked list of config variables (no secrets). `.env` is git-ignored. |

## Folders
| Path | Owns |
|---|---|
| `docs/SPEC.md` | The product spec: features, screens, phases, technical decisions, decision log, glossary. |
| `docs/plans/` | Detailed phase plans: `v0-aesthetic-sandbox.md`, `spike1-narvis-brain.md` (brief shape superseded), `spike1-agentic-thread.md` (locked 2026-12-16), `spike1-prompt-drafts.md` (earlier prompt record). |
| `docs/origin/` | The founding Gemini transcript, read-only. History, not instructions. |
| `docs/roadmap/` | Offline visual highway roadmap (`index.html`), task board (`tasks.html`), and single-source-of-truth data (`roadmap.js`). |
| `scripts/` | Roadmap CLI (`roadmap.py`), validator (`check_roadmap.py`), and dev runner (`dev.mjs`). |
| `prompts/` | **Protected.** Model-facing Markdown approved by the creator: `narvis.md`, `daily-brief-thread.md`, `item-fix.md`, `item-description.md`, `image-cleanup.md`. See `prompts/README.md`. |
| `server/` | Local Node + TypeScript HTTP/SSE server on 127.0.0.1: state, media, intake, Daily Brief thread, fixer, delete/choose routes, `.env` loading. The one local door between `ui/`, `brain/` and `vault/`. |
| `brain/` | Brain Adapter, drivers, shared N tools, prompt loader, context builders, agent loop. No UI code. |
| `vault/` | Plain-file local storage (`store.ts` + tests). No AI logic. |
| `vault/data/` _(git-ignored)_ | The person's real items, photos, drafts, profile, Taste Note, briefs, chats. |
| `ui/` | Web frontend (Vite + React + Tailwind + Motion + Radix). No direct model calls. |

## Inside `brain/`
| Path | Owns |
|---|---|
| `types.ts` | Shared Brain interop: prompts set, tool context, stream events, Brain interface. |
| `prompts.ts` | Loads approved Markdown from `/prompts`; fails clearly if one is missing. |
| `context.ts` | Builds plain-text context blocks for closet, profile, taste note, brief. |
| `tools.ts` | Agent tools: `list_closet`, `get_item`, `get_brief`, `generate_directions`, `generate_outfit`, `swap_outfit_item`; fixer tool `update_item_fields` + patch validation. |
| `agent.ts` | Provider-agnostic OpenAI-compatible streaming agent loop (prose/tool calls/parts), wire-history/request builders, shared `thread` + `fixItem` methods, per-conversation session config. |
| `opencode.ts` | OpenCode Go driver (`OPENCODE_BASE_URL`, `OPENCODE_MODEL`, `OPENCODE_API_KEY`, `x-opencode-session`): agent chat/tools/fixer; image methods delegate to OpenRouter. |
| `openrouter.ts` | OpenRouter driver: full agent contract via `agent.ts` + vision item description (with non-garment refusal) + image cleanup; health/live checks. |
| `subscription.ts` | Subscription harness stub (Claude Code, Antigravity, OpenCode ACP) — still clear-error; next pass. |

## Inside `vault/`
| Path | Owns |
|---|---|
| `store.ts` | Plain-file storage: item folders, intake drafts (incl. `not_clothing`), approve/discard/updateItem/deleteItem, empty profile/taste-note files, briefs/chats JSON (ordered assistant parts, daily reset normalization), media path validation. |
| `store.test.ts` | Automated vault tests. |

## Inside `ui/src/`
| Path | Owns |
|---|---|
| `main.tsx`, `App.tsx` | Entry point; header, view switching (`#/room`, `#/brief`, `#/intake`, `#/profile`), loads real state from `/api/state`, painted-vs-drawn landscape switch (`briefLive`). |
| `lib/types.ts`, `lib/store.ts`, `lib/sse.ts` | API types (brief, directions, outfits, chat parts, drafts), shared state context, SSE stream reader. |
| `lib/utils.ts` | Class-name helper. |
| `styles/tokens.css`, `styles/base.css` | Fuji Morning tokens; resets, grain, buttons, sheet, legacy range classes. |
| `fog/Landscape.tsx` | The one landscape behind the app: painted while Narvis greets on the Daily Brief start screen, contour drawing otherwise. |
| `fog/FogVeil.tsx` | Swarm Rebuild dissolve/condense canvas wrapper used when outfit cards appear. |
| `components/ItemPhoto.tsx` | Renders real vault photos (cleaned or original). |
| `components/PhotoDropzone.tsx` | Real upload dropzone with drag depth, paste, validation, previews and animated rows (21st.dev-inspired, N-themed). |
| `components/DirectionCards.tsx` | Clickable five-direction cards inline in the thread (chosen state check badge). |
| `components/OutfitCard.tsx` | Inline outfit card: number, title, 2D category-slot mannequin stack of real garment photos, slider, "Wear this today". |
| `components/OutfitSlider.tsx` | Visual-only 1–100 slider with value bubble on interaction (GooseUI Range Slider pattern restyled). |
| `components/ThreadMessage.tsx` | Thread turn renderer: user paper bubble, assistant prose with light `*em*`/`**strong**`, grouped inline direction/outfit blocks, streaming caret. |
| `components/ToolSteps.tsx` | Live "thinking" checklist panel + collapsed persisted "quiet steps" disclosure + thinking dots. |
| `components/ThreadComposer.tsx` | Sticky auto-growing composer (Enter send, Shift+Enter newline). |
| `components/FixSheet.tsx` | "This is wrong" per-piece side chat (photos + current fields + streaming prose + `update_item_fields` live refresh + suggestion chips). |
| `components/Prose.tsx` | Small inline markdown emphasis renderer for Narvis's prose. |
| `components/ItemDetailSheet.tsx` | Real photo sheet with cleaned/original toggle, tailor notes, "This is wrong" → FixSheet, Remove from Closet with confirm. |
| `components/TasteNotePanel.tsx` | Read-only real vault note; editing arrives in Spike 2. |
| `components/Contour.tsx` | Shared contour line separator. |
| `screens/QuietRoom.tsx` | Real Closet grid + filters + today's chosen outfit + empty state. |
| `screens/IntakeScreen.tsx` | Real upload → cleaning → review → approve/discard/retry flow, non-garment refusal card, per-draft "This is wrong" FixSheet. |
| `screens/DailyBrief.tsx` | Mountain start screen (optional context, Start Daily Brief) + full agentic thread: streamed parts, live steps, direction picking, outfit choosing, auto-scroll, composer. |
| `screens/ProfileScreen.tsx` | Parked Spike 1 state showing real empty vault fields. |
| `components/Garment.tsx`, `TryOnFigure.tsx`, `mock/*` | Old V0 mock fixtures kept for reference; not used on the real path. |

## Data flow (current)
```
photo upload ─▶ server ─▶ vault draft ─▶ OpenRouter image cleanup + vision description (or not-clothing refusal) ─▶ review / "This is wrong" fixer ─▶ Approve ─▶ vault item
Daily Brief: ui ─▶ POST /api/brief/thread (SSE) ─▶ brain agent (OpenCode Go Muse Spark: /prompts + vault context + tools) ─▶ streamed prose, direction/outfit parts, brief updates ─▶ inline thread cards
"This is wrong": ui FixSheet ─▶ POST /api/fix (SSE) ─▶ brain.fixItem (photos + fields + update_item_fields) ─▶ item.json patched ─▶ live refresh
Wear / Remove: ui ─▶ POST /api/brief/choose · POST /api/items/:id/delete ─▶ vault
```

## Stack
Root: plain Node 22 + TypeScript type stripping, zero runtime dependencies; `.env` config.
UI: **Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion (`motion/react`) + Radix UI + Lucide**.
Agent: OpenCode Go OpenAI-compatible endpoint (Muse Spark 1.3 Contributor) for prose/tools/fixer; OpenRouter for image cleanup + item vision description; OpenRouter driver retained as the full test path.
