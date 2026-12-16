# STATE.md

The project's shared notes. Every agent reads this at the start of a session and updates it at the end.

_Last updated: 2026-12-16_

## Working now
- **V0 approved** on `v0-aesthetic-sandbox` (commit `674deb7`); creator polishing V0 on a separate branch.
- **Spike 1 in progress** on `spike1-narvis-brain` (separate worktree).
- **Prompts approved and written** to `/prompts/`: `narvis.md`, `daily-brief-directions.md`, `daily-brief-outfits.md`, `freeform-cat.md`, `item-description.md`, `image-cleanup.md`. `prompts/README.md` lists them.
- **OpenRouter vertical slice works**: plain-file vault, Brain Adapter + four N tools, local Node HTTP/SSE server, real photo Intake (cleanup + vision description + approve), live Daily Brief Mode 1/2, streaming Freeform Cat. `npm test` passes 7 tests; `npm --prefix ui run build` and lint pass.
- **Live-tested with OpenRouter**: directions, outfit generation (4 sample items), chat streaming, image cleanup + item description via `google/gemini-3.1-flash-lite-image` / `google/gemini-2.5-flash-lite`. Test vault data was cleared afterwards.
- **UI**: new `PhotoDropzone` built from 21st.dev design references (GooseUI Dropzone + blocks.so File Upload with Preview), restyled to Fuji Morning; real photos replace drawn SVG garments on the real path. Credits in `THIRD_PARTY_NOTICES.md`.

## Current target
**Spike 1: Narvis's brain, end to end (`0.2.0`).**

Remaining:
- **Subscription driver (`brain/subscription.ts`) is still a clear-error stub.** Needs Claude Code, Antigravity (`agy`), OpenCode adapters; `brain-adapter-drivers` is `doing`.
- Creator browser check of Intake → Closet → Daily Brief → Freeform Cat on the real path.
- Creator real-clothes test (outfits they'd actually wear).

## Next up
1. Wire subscription driver for Claude Code, Antigravity, OpenCode (ACP for agy/OpenCode, official Claude interface; credit T3 Code if code adapted).
2. Creator click-through: `npm run dev` from repo root, then open the UI URL.
3. Verify all four paths (OpenRouter + Claude + Antigravity + OpenCode) on the same contract.

## Open questions for the creator
- Real name for the app and the butler.
- OpenRouter key was pasted in chat earlier; rotate when convenient and update `.env`.

## Deferred (do not build yet)
- Spike 2: rating persistence, interview, Taste Note editing, Profile onboarding, "This is wrong".
- Spike 3: try-on, reference photo, batch front/back intake.
- Full agent harness beyond Spike 1 tools (V1, `spike3-full-agent-harness`).
- V2: gap analysis, shopping advice, repeat memory, multi-pose, mobile.
- Weather lookup.
