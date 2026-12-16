# STATE.md

The project's shared notes. Every agent reads this at the start of a session and updates it at the end.

_Last updated: 2026-12-16_

## Working now
- **V0 approved** on `v0-aesthetic-sandbox` (commit `674deb7`); creator polishing V0 on a separate branch.
- **Spike 1 agentic-brief pass built** on `spike1-narvis-brain` (see `docs/plans/spike1-agentic-thread.md`): v2.0 vault thread model, server routes, agents, fixer, and the rebuilt UI are in place. `npm test` passes 11 tests; `npm --prefix ui run build` and lint pass.
- **Prompts updated with creator go-ahead for this pass** (review welcome): `prompts/narvis.md` rewritten to warm/chatty/playful + honest; new `daily-brief-thread.md` and `item-fix.md`; `item-description.md` now refuses non-garments; `image-cleanup.md` untouched. Retired old directions/outfits/freeform-cat prompt files.
- **Daily Brief is now one agentic thread**: mountain start screen with optional note + Start Daily Brief → streamed warm prose → tool calls (all available always: `list_closet`, `get_item`, `get_brief`, `generate_directions`, `generate_outfit`, `swap_outfit_item`) → 5 clickable direction cards inline → click one → more prose + 2–3 outfit cards streaming inline with 2D category-slot mannequin stack, visual-only 1–100 slider and "Wear this today". Fresh thread/day; no pinned tray; no Freeform Cat sidebar; no try-on.
- **Model path**: chat/tools/fixer run through the OpenCode Go OpenAI-compatible key (`BRAIN_DRIVER=opencode`, `OPENCODE_MODEL=muse-spark-1.3-contributor`, `reasoning_effort=low`, `x-opencode-session` header per conversation). Intake cleanup + vision description stay on OpenRouter (`google/gemini-3.1-flash-lite-image`, `google/gemini-2.5-flash-lite`). `OPENCODE_API_KEY` is in git-ignored `.env`. Health reports driver/model/key flags.
- **Intake honesty + fixer**: description prompt/schema can return `notGarment` → draft card says "That doesn't look like clothing" with reason, keeps original only, Try again/Discard. Every ready intake card and Closet item sheet has **This is wrong** → focused side chat (`/api/fix`) where Narvis sees original+cleaned photos + fields, pushes back when wrong, and patches fields via `update_item_fields`. Item sheet also has **Remove from Closet** behind a confirm.
- **Live-tested** on a temp vault (port 8799): blank start turn → intro prose + 5 directions; direction pick → 2 outfits streamed with prose; fixer pushback on a false claim, successful field patch on a real request; non-garment icon upload refused (`not_clothing`); choose toggle + item delete routes. UI screenshots checked headlessly (start screen, thread top/cards, item sheet, fix sheet). Real vault untouched apart from the still-present icon item.
- **21st.dev**: `find` inspo pass (~64 thumbnails, 15 shortlisted, 12 shown in gallery); no generate tool. Daily code retrieval was locked (2/day free limit), so Message Thread (`31661`) and GooseUI Range Slider (`52776`) were reverse-engineered from previews and credited in `THIRD_PARTY_NOTICES.md`.

## Current target
**Spike 1: Narvis's brain, end to end (`0.2.0`).**

Remaining:
- **Creator browser check** of the new slice: Intake (upload, This is wrong, non-garment refusal) → Closet item sheet (This is wrong, Remove) → Daily Brief start screen → directions → outfits → Wear this today. Live server on `http://127.0.0.1:8787`.
- **Creator real-clothes test**: upload real clothes (the vault still has the test app-icon item described as a grey sweater — open it in Quiet Room → Remove from Closet, or ask me to clear it) and judge whether Narvis's outfits are wearable.
- **Subscription harness drivers** (`brain/subscription.ts`) remain a clear-error stub (Claude Code, Antigravity `agy`, OpenCode ACP) — next pass, unless creator changes priority.
- **Prompt review**: creator should review the rewritten `narvis.md`, new `daily-brief-thread.md` + `item-fix.md`, and the non-garment refusal in `item-description.md`; any taste edits belong there.

## Next up
1. Creator click-through on the running local server; fix anything that feels off.
2. Verify outfit prose/card balance with a real closet (the test vault reused one photo for every seed item, so the 2D stack still needs a real-photo check).
3. Wire subscription harness drivers for Claude Code, Antigravity, OpenCode so the same contract runs on them; keep OpenRouter as test path.
4. Rotate the OpenRouter key when convenient; the OpenCode Go key now lives in `.env` too.

## Open questions for the creator
- Real name for the app and the butler.
- Open questions from the lock: `muse-spark-1.3-contributor` is the Contributor tier (prompts may be used for training) — swap `OPENCODE_MODEL` if you want a non-training model for personal wardrobe data. `reasoning_effort=low` is the default; `minimal` is faster.
- OpenRouter key was pasted in chat earlier; rotate when convenient.

## Deferred (do not build yet)
- Spike 2: slider persistence + permanent memory, "Got time to talk?" popup/interview, Taste Note editing, Profile onboarding.
- Spike 3: try-on, reference photo, batch front/back intake.
- Full agent harness beyond the current six tools + fixer tool (V1, `spike3-full-agent-harness`).
- V2: gap analysis, shopping advice, repeat memory, multi-pose, mobile.
- Weather lookup; Jev / System One models.
