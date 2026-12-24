# STATE.md

The project's shared notes. Every agent reads this at the start of a session and updates it at the end.

_Last updated: 2026-12-24_

## Working now
- **Profile relaid out to match (2026-12-24, on `fuji-relayout`, awaiting the creator's verdict).** Each part of the profile is a full-width row with its name set large; the reference photo slot is contour rings. Still read-only until Spike 2.
- **Intake relaid out to match (2026-12-24, on `fuji-relayout`, approved by the creator).** Drop area is contour rings on the hill; each draft gets a full-width row with its buttons in a fixed column. Upload, cleaning, splitting and fixing unchanged.
- **Quiet Room relaid out to match (2026-12-24, on `fuji-relayout`, approved by the creator).** Greeting and Start button over a clear painting, today's outfit on the hill with its name split either side (a giant sun was tried and rejected); the Closet is one full-width row per category; the Taste Note closes the page on a dark ridge.
- **Daily Brief relaid out (2026-12-24, on `fuji-relayout`, approved by the creator).** Directions are full-width mountain ridges, each outfit fills a window with its name split either side. The suns that marked choices were removed at the creator's request. Still one thread; behaviour, server, brain and prompts unchanged.
- **Fuji look finished (2026-12-24, on `fuji-relayout`, kept by the creator, who felt it changed little).** A grey-and-tartan redesign was tried on 2026-12-23 and rejected; don't bring it back. The Fuji Morning look was restored and improved: a richer painting behind every screen, a paper hill that holds the clothes, larger type and garments, lone outfits side by side. Behaviour, server, brain, vault and prompts unchanged. Checked with replay data at five sizes and with reduced motion; not yet seen with real garment photos.
- **V0 approved** on `v0-aesthetic-sandbox` (commit `674deb7`); creator polishing V0 on a separate branch.
- **`main` now holds Spike 1** (`a066ffb`, merged locally from `spike1-narvis-brain`; not pushed).
- **Multi-garment Intake pass** lives on branch `multi-garment-intake` (based on `a066ffb`): one photo may hold several spaced-out pieces; `item-detect.md` returns normalized boxes, `server/crops.ts` (uses `sharp`) normalizes EXIF orientation and cuts padded JPEG crops, the first draft is swapped to crop 1 via `replaceDraftRaw`, and each crop runs the existing single-garment describe → cleanup → review → approve flow. Drafts carry optional `split: { group, index, total }` labels; UI copy mentions several spaced pieces, cards show "split 1/2 of one photo". Prompts: new `item-detect.md` pending creator review. `npm test` passes 23 tests; UI build + lint clean. Browser check with real multi-piece photos pending (`split-one-intake-photo-into-separate-garment-drafts-when-several-pieces-are-laid-out-together` is `unverified`).
- **Local server** is running at **http://127.0.0.1:8787** (`BRAIN_DRIVER=opencode`, model `muse-spark-1.3-contributor`); Vite dev UI as printed by `npm run dev` (port 5175).
- **Real vault is clean and empty** (profile/Taste Note blank, 0 items, 0 drafts, no brief/chat). The earlier app-icon test item and old test brief were archived to `C:\Users\Linqi\AppData\Local\Temp\opencode\vault-backup-20261215-203324` and removed from `vault/data` before restart. Ready for the creator's real clothes.
- **The slice**: Intake (photo → original-photo description → non-garment refusal with no cleanup → only real garments get OpenRouter cleanup → review card, "This is wrong" side chat, Discard, Approve) → Quiet Room Closet (real photos, filters, item sheet with cleaned/original toggle, "This is wrong", Remove from Closet) → Daily Brief (painted mountain start screen with optional note + Start Daily Brief → one agentic thread: streamed warm/chatty/playful prose → 5 clickable direction cards inline → pick one → 2–3 streamed outfit cards inline, each a 2D category-slot mannequin stack of real garment photos + prose + visual-only 1–100 slider + "Wear this today") → chosen outfit shows in Quiet Room; fresh thread/day; repeat memory/Taste Note editing/try-on/weather stay parked.
- **Prompts updated** with the creator's go-ahead for this pass (review welcome): `narvis.md` (warm, chatty, playful; honest; no length guidance), new `daily-brief-thread.md` + `item-fix.md`, `item-description.md` (original-photo wording + `notGarment` refusal), `image-cleanup.md` untouched. Retired the old directions/outfits/freeform-cat prompts.
- **Drivers (Brain Adapter)**:
  - `opencode` (default): OpenCode Go OpenAI-compatible key (`https://opencode.ai/zen/go/v1`, `OPENCODE_MODEL`, `reasoning_effort` env, `x-opencode-session` per conversation) for chat prose/tools/item fixer **and the intake item description (Muse sees the original photo first)**; image cleanup stays on OpenRouter with **`meta/muse-image`** (`OPENROUTER_IMAGE_MODEL`).
  - `openrouter`: full agent contract + images through OpenRouter; kept as the test path.
  - `subscription` (**implemented + live-tested**): `HARNESS=claude | antigravity | opencode`. Fresh isolated harness session per turn with N's tools exposed through `scripts/n-mcp.mjs` → `/api/bridge/:id`. Claude via print-mode stream-json; OpenCode/Antigravity via native ACP; auto-allow permission responses, image blocks for fixer, kill-tree cleanup, optional `CLAUDE_MODEL` / `OPENCODE_ACP_MODEL`. Verified live on all three: thread start + direction pick + fixer field patch.
  - `OPENCODE_API_KEY` is in git-ignored `.env` (copied from the local OpenCode auth file); `.env.example` documents all switches.
- **Fixes from live UI QA**: (1) intake used to clean up before describing — the cleanup model hallucinated a leather jacket from the app icon and the description followed it. Now the original photo is described first; non-garments stop as `not_clothing` with no cleanup call; notes always come from the original photo. (2) direction cards are clickable the moment they appear; an early click while Narvis is still finishing prose is queued and shown as chosen immediately, then runs when that turn lands. (3) streaming text blocks are separated per model round; UTF-8 multibyte chunks decode safely.
- **Dev Mode & Model Playground** (merged to `main`): Quiet Settings button in header with hidden 5-tap / `Ctrl+Shift+D` shortcut opens a collapsible right-hand Dev Drawer (`SettingsModal.tsx`, `DevDrawer.tsx`, `server/dev.ts`, `brain/replay.ts`). Supports `vault/dev-data/` isolation, save/restore seed (`vault/dev-seed/`), one-click brief/day/vault resets, hot-swapping Brain drivers (`replay`, `opencode`, `openrouter`, `subscription`), full **Inspector** (model thoughts/reasoning, tool call args/results, token usage, intake/fixer traces, copy JSON debug bundle), **session-only prompt overrides** + JSON tool schemas, and an interactive Model Playground.
- **In-browser background removal**: Intake no longer runs automatic OpenRouter cleanup; uploads go straight to `describeItem` → `ready` with the original photo, and users can click **"Clean background"** on any Intake draft or Quiet Room item sheet to remove the background locally in-browser as a transparent PNG (`@imgly/background-removal` → `POST /api/:kind/:id/cleaned`), or skip cleanup entirely.
- **Verified**: `npm test` passes 17 tests (vault, tools, fix tool patching, bridge registry, prompt loading, request builders, shared describe messages/JSON normalisation). UI build + lint clean. Browser click-through on a temp vault verified start → directions → outfits → Wear this today → Quiet Room → fixer tool update → Intake refusal card; screenshots checked for start screen, thread, cards, sheets, Intake. Live model check: Muse described an icon as `notGarment` in 3s and `meta/muse-image` cleaned a garment in 9s. Temp test servers stopped; dev server running on http://localhost:5175 (API http://127.0.0.1:8787).
- **21st.dev inspo** (~64 thumbnails, 15 shortlisted, 12 shown; no generate tool; daily retrieval limit hit): Message Thread, Thinking State, AI Task List, Chat Panel, Radio Cards, Choice Cards, GooseUI Range Slider, Adaptive Sheet, etc. — credited in `THIRD_PARTY_NOTICES.md`; none copied verbatim.

## Current target
**Spike 1: Narvis's brain, end to end (`0.2.0`).** Core implementation complete; verification pending.

Remaining:
- **Creator verdict on the new Profile layout** (`profile-layout`), the last of the four screens.
- **Push**: this repo has no git remote, so `fuji-relayout` exists only on this machine until the creator picks where it goes.
- **Creator browser check** on http://127.0.0.1:8787: add real clothing photos in Intake (watch the refusal on non-clothing, "This is wrong", Approve), then Daily Brief with real clothes.
- **Creator check of multi-garment Intake**: upload a flat lay with 2–4 spaced-apart pieces, confirm the split crops/boxes land on the right pieces and each card is labelled; check a single-garment photo still keeps its original framing.
- **Creator real-clothes test**: judge whether Narvis's outfits are actually wearable; the 2D stack has only been seen with repeated test photos so far.
- **Creator review of the rewritten `/prompts`** (`narvis.md`, `daily-brief-thread.md`, `item-fix.md`, `item-description.md`) — taste edits belong there.
- Optional: run the subscription harnesses against the real vault once the creator picks preferred models/harness; current defaults use each harness's own signed-in/config default.

## Next up
1. Creator uploads real clothes; fix anything that feels off.
2. Decide whether default driver stays `opencode` (Muse Spark) or flips to a subscription harness; tune `OPENCODE_REASONING_EFFORT` if chat feels slow.
3. Spike 2 planning: persisted 1–100 slider + permanent memory, "Got time to talk?" popup/interview, editable Taste Note, Profile onboarding.

## Open questions for the creator
- Real name for the app and the butler.
- **Muse Spark 1.3 Contributor** is the Contributor tier (prompts may be trained on) and OpenCode Go docs intend coding-agent traffic; change `OPENCODE_MODEL` in `.env` if that tradeoff changes. `reasoning_effort=low` is the default; `minimal` is faster.
- Rotate the OpenRouter key (pasted in chat earlier) and the OpenCode Go key is now also in `.env`.
- OpenCode ACP harness used the user's configured OpenCode model (`deepseek-v4.1-flash`) and was slow (~3–5 min/turn); optional `OPENCODE_ACP_MODEL` can pick another model. Claude Code (~17s) and Antigravity (~46–59s) were faster.

## Deferred (do not build yet)
- Spike 2: persisted slider + permanent memory, "Got time to talk?" popup/interview, Taste Note editing, Profile onboarding.
- Spike 3: virtual try-on, reference photo, batch front/back intake.
- Full agent harness beyond the current six tools + fixer tool (V1, `spike3-full-agent-harness`).
- V2: gap analysis, shopping advice, repeat memory, multi-pose, mobile.
- Weather lookup; Jev / System One decision models.
