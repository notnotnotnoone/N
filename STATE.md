# STATE.md

The project's shared notes. Every agent reads this at the start of a session and updates it at the end.

_Last updated: 2026-12-15_

## Working now
- **V0 is approved.** Creator approved the click-through on 2026-12-15; all seven V0 implementation tasks are marked done on `v0-aesthetic-sandbox` (commit `674deb7`). Creator is polishing V0 on a separate branch. `pick-real-name` is still open.
- **Spike 1 plan written** at `docs/plans/spike1-narvis-brain.md` on branch `spike1-narvis-brain` (separate worktree so V0 polish does not collide).
- `CONTEXT.md` added as the shared glossary; `docs/SPEC.md` and the roadmap now include the **full agent harness** in V1 (`spike3-full-agent-harness`).
- Roadmap 0.2.0 refined: added `spike1-local-server-bridge`; all Spike 1 tasks link to the plan.

## Current target
**Spike 1: Narvis's brain, end to end (`0.2.0`).**

Locked decisions:
- Small local Node + TypeScript `server/` on 127.0.0.1; UI talks only to it. `brain/` holds the Brain Adapter and two drivers; `vault/` stores plain files under git-ignored `vault/data/`.
- Drivers: OpenRouter API (test mode) and subscription driver for **Claude Code** (official SDK), **Antigravity** and **OpenCode** (native ACP). T3 Code is reference only; any adapted code gets MIT credit in `THIRD_PARTY_NOTICES.md`.
- Prompts live in `/prompts`; agent drafts six prompts and waits for creator approval before writing any.
- Intake: reuse V0 screen, one photo per item, Approve before it enters the Closet.
- Profile and Taste Note start empty; V0 fake data stays out of the real flow. No weather lookup.
- Freeform Cat tools for Spike 1: `list_closet`, `get_item`, `get_brief`, `swap_outfit_item`.
- Rating slider, try-on, Profile/Taste Note editing, and "This is wrong" stay visibly parked until their spikes.

## Next up
1. Draft the six Spike 1 prompts and get creator approval before writing to `/prompts`.
2. Build vault, Brain Adapter + OpenRouter driver, local server bridge, then intake → Daily Brief → Freeform Cat.
3. Add the subscription driver for all three harnesses; verify all four paths (OpenRouter + Claude + Antigravity + OpenCode).

## Open questions for the creator
- Real name for the app and the butler.
- Review/approve the Spike 1 prompt drafts.
- The OpenRouter key was pasted in chat; rotate it when convenient and update `.env`.

## Deferred (do not build yet)
- Spike 2: rating persistence, interview, Taste Note editing, Profile onboarding, "This is wrong".
- Spike 3: try-on, reference photo, batch front/back intake.
- V2: gap analysis, shopping advice, repeat memory, multi-pose, mobile.
- Extra harnesses beyond Claude Code, Antigravity, OpenCode.
- Weather lookup.
