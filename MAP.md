# MAP.md

What every file and folder owns, and how data flows. If something isn't on this map, add it or delete it. Entries marked _(planned)_ don't exist yet.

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
