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
| `scripts/n-mcp.mjs` | Tiny stdio MCP helper a subscription harness spawns; exposes the active turn's N tools and forwards calls to `N_BRIDGE_URL`. |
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
| `prompts/` | **Protected.** Model-facing Markdown approved by the creator: `narvis.md`, `daily-brief-thread.md`, `item-fix.md`, `item-description.md`, `item-detect.md`, `image-cleanup.md`. See `prompts/README.md`. |
| `server/` | Local Node + TypeScript HTTP/SSE server on 127.0.0.1: state, media, intake (find pieces on the original photo → split several spaced-out pieces into padded crops → describe original first → refuse non-garment → cleanup only real garments), Daily Brief thread, fixer, delete/choose routes, `/api/bridge/:id` for subscription harnesses, `/api/dev/*` for Dev Mode & Playground (`server/dev.ts`), `.env` loading. The one local door between `ui/`, `brain/` and `vault/`. |
| `server/crops.ts` | Image plumbing for split intake: EXIF orientation normalization, padded garment-box cropping, JPEG crops (via `sharp`). |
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
| `opencode.ts` | OpenCode Go driver (`OPENCODE_BASE_URL`, `OPENCODE_MODEL`, `OPENCODE_API_KEY`, `x-opencode-session`): agent chat/tools/fixer + intake item description on Muse (original photo first; `notGarment` refusal); image cleanup delegates to OpenRouter (`meta/muse-image` by default). |
| `openrouter.ts` | OpenRouter driver: full agent contract via `agent.ts` + vision item description (original photo first; `notGarment` refusal; optional cleaned image) + image cleanup (`OPENROUTER_IMAGE_MODEL`, default `meta/muse-image`). |
| `describe.ts` | Shared vision plumbing for drivers: describe messages (`buildDescribeMessages`) + strict JSON parsing/normalisation (`parseDescription`), garment detection messages (`buildDetectMessages`) + box validation/dedupe (`parseDetectResult`), non-garment refusal, readable HTTP errors. |
| `subscription.ts` | Subscription driver (Claude Code, Antigravity, OpenCode): fresh isolated harness session per turn; thread + fixer through the per-turn MCP bridge; image methods delegate to OpenRouter. |
| `bridge.ts` | In-process registry for active agent turns (`registerBridge`, `bridgeTools`, `callBridge`, `bridgeUrl`) used by the local `/api/bridge/:id` route and `scripts/n-mcp.mjs`. |
| `acp.ts` | Minimal Agent Client Protocol stdio client (initialize, session/new + MCP config, optional session config/set_config_option, session/prompt stream, permission auto-allow, session updates, kill tree). |
| `claude.ts` | Claude Code print-mode stream-json runner (`--input-format stream-json`, `--system-prompt`, `--setting-sources ""`, `--tools ""`, strict MCP config, partial-message text deltas, image content blocks). |
| `bin.ts` | Resolves harness CLI executables on Windows (`.exe` / shim reading) and `killTree` for cleaning up harness child processes. |
| `replay.ts` | Deterministic Replay Brain driver (`replay`) for instant/fast/realistic SSE micro-interaction testing, early-click simulation, refusal/error scenarios, and zero-cost intake. |

## Inside `vault/`
| Path | Owns |
|---|---|
| `store.ts` | Plain-file storage: item folders, intake drafts (incl. `not_clothing`, `split` group metadata, `replaceDraftRaw`), approve/discard/updateItem/deleteItem, empty profile/taste-note files, briefs/chats JSON (ordered assistant parts, daily reset normalization), media path validation. |
| `store.test.ts` | Automated vault tests. |

## Inside `ui/src/`
| Path | Owns |
|---|---|
| `main.tsx`, `App.tsx` | Entry point; header, view switching (`#/room`, `#/brief`, `#/intake`, `#/profile`), loads real state from `/api/state`. |
| `lib/types.ts`, `lib/store.ts`, `lib/sse.ts`, `lib/bgRemove.ts` | API types (brief, directions, outfits, chat parts, drafts), shared state context, SSE stream reader, and on-demand in-browser transparent background removal (`@imgly/background-removal`). |
| `lib/utils.ts` | Class-name helper. |
| `styles/tokens.css`, `styles/base.css` | Fuji Morning tokens; resets, grain, buttons, sheet, paper rise, mist, legacy range classes. |
| `fog/Landscape.tsx` | The one painted landscape behind every screen; sits lower on portrait screens. |
| `fog/FogVeil.tsx` | Swarm Rebuild dissolve/condense canvas wrapper used when outfit cards appear. |
| `components/ItemPhoto.tsx` | Renders real vault photos (cleaned or original). |
| `components/PhotoDropzone.tsx` | Real upload dropzone with drag depth, paste, validation, previews and animated rows (21st.dev-inspired, N-themed). |
| `components/DirectionRidges.tsx` | The directions as full-width mountain ridges inline in the thread; the chosen one carries a check. |
| `components/OutfitCard.tsx` | One outfit to a window, inline in the thread: garment photos laid out like a body on a hill line, its name split either side, pieces, slider, "Wear this today". |
| `components/OutfitSlider.tsx` | Visual-only 1–100 slider (GooseUI Range Slider pattern restyled). |
| `components/ThreadMessage.tsx` | Thread turn renderer: user paper bubble, assistant prose with light `*em*`/`**strong**`, grouped inline direction/outfit blocks, streaming caret. |
| `components/ToolSteps.tsx` | Live "thinking" checklist panel + collapsed persisted "quiet steps" disclosure + thinking dots. |
| `components/ThreadComposer.tsx` | Sticky auto-growing composer (Enter send, Shift+Enter newline). |
| `components/FixSheet.tsx` | "This is wrong" per-piece side chat (photos + current fields + streaming prose + `update_item_fields` live refresh + suggestion chips). |
| `components/Prose.tsx` | Small inline markdown emphasis renderer for Narvis's prose. |
| `components/ItemDetailSheet.tsx` | Real photo sheet with cleaned/original toggle, tailor notes, "This is wrong" → FixSheet, Remove from Closet with confirm. |
| `components/SettingsModal.tsx` | Quiet Settings modal with hidden 5-tap / `Ctrl+Shift+D` shortcut to unlock Dev Mode. |
| `components/DevDrawer.tsx` | Collapsible Dev Mode side drawer: Dev Vault isolation & resets, day simulation, Brain driver switcher, last-turn inspector, and Model Playground. |
| `components/TasteNotePanel.tsx` | Read-only real vault note; editing arrives in Spike 2. |
| `components/Contour.tsx` | Shared contour line separator. |
| `fog/ridge.ts` | Ridge and conifer shapes shared by the painting and the direction ridges. |
| `components/Paper.tsx` | The alabaster hill in front of the painting; holds each screen's clothes and work. |
| `components/Shelf.tsx` | The lines clothes stand on: `Shelf` (shared by neighbours in a row) and `HillLine` (edge to edge). |
| `components/OutfitFigure.tsx` | An outfit's photos laid out like a body; used by outfit cards and the Quiet Room. |
| `components/Terrace.tsx` | One kind of clothing across the whole window in the Closet: large name, pieces on one hill line, slides sideways when full. |
| `screens/QuietRoom.tsx` | Real Closet grid + filters + today's chosen outfit + empty state. |
| `screens/IntakeScreen.tsx` | Real upload → piece detection / split when several spaced pieces share one photo → original-photo description → non-garment refusal card (no cleanup) or cleanup → review → approve/discard/retry flow, split labels per card, per-card "This is wrong" FixSheet. |
| `screens/DailyBrief.tsx` | Mountain start screen (optional context, Start Daily Brief) + full agentic thread: streamed parts, live steps, direction picking (early clicks while a turn is finishing are queued and shown as chosen immediately), outfit choosing, auto-scroll, composer. |
| `screens/ProfileScreen.tsx` | Parked Spike 1 state showing real empty vault fields, one full-width row each. |
| `components/Rings.tsx` | Closed contour rings that mark where a photo goes (Intake drop area, Profile reference photo). |
| `components/Garment.tsx`, `TryOnFigure.tsx`, `mock/*` | Old V0 mock fixtures kept for reference; not used on the real path. |

## Data flow (current)
```
photo upload ─▶ server ─▶ vault draft ─▶ OpenRouter vision description on the ORIGINAL photo (not-clothing refusal stops here, no cleanup) ─▶ OpenRouter image cleanup only for real garments ─▶ review / "This is wrong" fixer ─▶ Approve ─▶ vault item
Subscription harnesses: brain/subscription.ts ─▶ fresh Claude/ACP session ─▶ scripts/n-mcp.mjs ─▶ POST /api/bridge/:id ─▶ active turn tools (same brief/part events)
Daily Brief: ui ─▶ POST /api/brief/thread (SSE) ─▶ brain agent (OpenCode Go Muse Spark: /prompts + vault context + tools) ─▶ streamed prose, direction/outfit parts, brief updates ─▶ inline thread cards
"This is wrong": ui FixSheet ─▶ POST /api/fix (SSE) ─▶ brain.fixItem (photos + fields + update_item_fields) ─▶ item.json patched ─▶ live refresh
Wear / Remove: ui ─▶ POST /api/brief/choose · POST /api/items/:id/delete ─▶ vault
```

## Stack
Root: plain Node 22 + TypeScript type stripping; one runtime dependency (`sharp` for splitting multi-piece Intake photos); `.env` config.
UI: **Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion (`motion/react`) + Radix UI + Lucide**.
Agent: OpenCode Go OpenAI-compatible endpoint (Muse Spark 1.3 Contributor) for prose/tools/fixer; OpenRouter for image cleanup + item vision description; OpenRouter driver retained as the full test path.
