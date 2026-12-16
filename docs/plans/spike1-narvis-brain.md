# Spike 1: Narvis's Brain, End to End

_Branch: `spike1-narvis-brain`. Status: planned 2026-12-15. The Daily Brief shape and Freeform Cat sidebar here were superseded on 2026-12-16 by the agentic thread pass — see [`spike1-agentic-thread.md`](spike1-agentic-thread.md). Everything else (vault, prompts firewall, plain files, OpenRouter image work, no slop) still holds._

## 1. What Spike 1 is for

Wire the smallest **real** styling loop into the V0 shell. No mock clothes, no canned Narvis lines, no fake actions.

**Done when:**

1. The creator uploads real clothing photos through Intake, sees them cleaned and described, and approves them into the Closet.
2. The Daily Brief produces real style directions and real outfits built only from the creator's vault items, streaming in as garment-stack cards.
3. Freeform Cat talks to real Narvis and can inspect the Closet, see the current outfits, and swap one piece in an outfit — with the card changing live.
4. The same flow works through the **OpenRouter API driver** and through the **subscription driver** on **Claude Code, Antigravity (`agy`), and OpenCode**.
5. Restarting the app keeps the Closet, current brief, and chat; nothing personal or secret is tracked by git.

**Out of Spike 1 (stays for later, and stays visibly parked in the shell):**

- −50/+50 rating persistence, "Got time to talk?" interview, editable Taste Note, conversational Profile onboarding, "This is wrong" (Spike 2).
- Virtual try-on, reference photo, batch front/back pairing (Spike 3).
- Weather lookup (use only what the creator types in the Daily Brief).
- More harnesses (Codex, Kiro, Pi, etc.). The driver is shaped so they can be added without touching the UI.
- Full agent harness: additional tools across Profile, Taste Note, item fixes, and try-on (V1, task `spike3-full-agent-harness`).

## 2. Locked decisions from the planning conversation

| Topic | Decision |
|---|---|
| Scope | Plan, then build Spike 1; V0 is approved and being polished on a separate branch. |
| AI access | Keep the Brain Adapter. Two drivers forever: **OpenRouter API** for testing and **subscription driver** for real daily use. Nothing outside `brain/` knows which is active. |
| Subscription driver | Drive the tools the creator already uses: **Claude Code, Antigravity (`agy`), OpenCode**. Built on their official interfaces: ACP for Antigravity and OpenCode, Claude's official SDK/session interface. Selected in `.env`, not in the UI. |
| T3 Code | Use it as reference/port small pieces if useful (MIT). Any adapted code keeps its copyright header and goes in `THIRD_PARTY_NOTICES.md` with the MIT license text. Do not copy the whole T3 app or bring in its Effect framework. |
| Prompts | Agent drafts every prompt and shows the creator; **nothing is written into `/prompts` without explicit approval**. No prompt text hardcoded in code. |
| Intake | Reuse the V0 Intake screen: upload → Narvis cleans and describes → review card → **Approve** before the item joins the Closet. One photo per item for now; no front/back pairing. |
| Profile and Taste Note | Start **empty**. Do not show V0 fake data in the real flow. Store empty plain files in the vault; if the creator hand-writes them, Daily Brief reads them. Real editing UI arrives in Spike 2. |
| Freeform Cat actions | Small set for Spike 1: look at the Closet, see the current outfits, swap one piece in an outfit. Tools change real vault data and the live card. |
| Weather | No weather service; Narvis uses only the creator's typed context. |
| OpenRouter | Creator has a key; it lives only in git-ignored `.env`. |
| Future | V1 (1.0.0) includes the full agent harness as task `spike3-full-agent-harness`. |

## 3. How the pieces fit

```
ui/  ──HTTP/SSE──▶  server/  ──▶  brain/  ──▶  OpenRouter API
                       │              └──▶  Claude Code / Antigravity / OpenCode
                       └─────────▶  vault/data/ (plain files, images)
```

- **`ui/`** renders screens and sends/receives JSON + streamed events. It never calls a model and never reads vault files directly.
- **`server/`** is a small local Node + TypeScript process. It owns the HTTP API, uploads, SSE streams, and the one local door between UI, brain, and vault. Binds to `127.0.0.1` only.
- **`brain/`** owns the Brain Adapter, both drivers, prompt loading, tool definitions, and structured output validation. No UI code.
- **`vault/`** owns reading/writing plain files and images. No AI logic.
- **`prompts/`** holds the approved Markdown prompts. Loaded by `brain/`, never edited by agents without approval.

### Run shape

- Root `.env` (gitignored) holds `OPENROUTER_API_KEY`, `BRAIN_DRIVER` (`openrouter` | `subscription`), `HARNESS` (`claude` | `antigravity` | `opencode`), model names, and `PORT`.
- `.env.example` is tracked with variable names and no secrets.
- One command from the repo root starts the local server and the Vite UI (Vite proxies `/api` to the local server). The built UI can also be served by the local server.
- The local server reports a clear, plain error if the selected harness is not installed/signed in or if the OpenRouter key is missing.

## 4. Vault: plain files on disk

`vault/data/` is gitignored. Everything is readable and editable by hand.

```
vault/data/
  items/<item-id>/
    item.json          # id, shortLabel, spec {fit, fabric, color, vibe}, colorName, category, createdAt, photos
    raw.<ext>          # original upload
    cleaned.png        # background-removed / cleaned photo
  intake/<draft-id>/   # drafts waiting for Approve; same shape as an item folder
  profile.json         # starts empty/blank; read by Daily Brief if filled by hand
  taste-note.md        # starts empty; read by Daily Brief if filled by hand
  briefs/<date>.json   # today's directions, context, outfits, chosen outfit
  chats/<date>.json    # Freeform Cat transcript for the current day
```

- `vault/` exposes small functions: list/get/add/update items, create/list/get drafts, approve draft → item, read/write profile, taste note, current brief, current chat.
- Approving a draft moves its folder into `items/` and makes it visible to the Closet and Daily Brief. Discarding removes the draft folder.
- File writes are atomic; paths are validated so an id can never escape `vault/data/`.
- The live UI uses real item photos; the old drawn SVG garments stay only for mock fixtures that are no longer on the real path.

## 5. Intake: real photo → cleaned item → review

1. Creator picks or drops photos in the Intake screen. Each photo becomes one draft item; raw file saved under `vault/data/intake/<id>/`.
2. Server calls OpenRouter with the approved `image-cleanup` prompt: removes the background and tidies the photo without changing the garment's real color, cut, or condition. Saves `cleaned.png`.
3. Server calls an OpenRouter vision model with the approved `item-description` prompt (raw + cleaned photo): returns short label + four tailor fields (fit, fabric, true color, vibe/condition), plus readable color name/swatch where possible. No invented details; uncertainty is allowed.
4. Intake review card shows the real cleaned photo and editable text. **Approve** moves it into the Closet; **Approve all** approves the batch. **Discard** removes a draft. A failed step shows an error and keeps the raw photo so it can be retried.
5. Quiet Room and the Closet read approved vault items. Empty Closet says so and points to Intake.

## 6. Brain Adapter and the two drivers

### Shared shape

The Brain Adapter takes a task: system prompt (loaded from `/prompts`), conversation/history, real context (closet summary, brief, profile/taste note if present), the allowed N tools, and a stream callback. It streams text and events and returns/executes tool calls.

**N tools for Spike 1** (defined once in `brain/tools/`, same behavior for both drivers):

| Tool | What it does |
|---|---|
| `list_closet` | Returns every approved item's id, short label, category, color name. Cheap scan. |
| `get_item` | Returns one item's vivid tailor description, plus its cleaned photo (and raw photo if requested). |
| `get_brief` | Returns the current directions and outfits (outfit id, item ids, note). |
| `swap_outfit_item` | Replaces one piece in one current outfit with a Closet item; validates the ids; updates the saved brief and emits a live update. |

Tools are executed by the server through vault functions; a model never writes files or edits the UI directly. Invalid ids are rejected with a plain result the model can recover from. The future full agent harness (V1) grows this same tool table — it does not add a second mechanism.

### Driver 1: OpenRouter API (`brain/openrouter.ts`)

- Uses the creator's OpenRouter key from `.env`.
- Streaming text + tool calls for chat, directions, outfits, and Freeform Cat.
- Vision for item descriptions; an OpenRouter image-editing model for photo cleanup.
- Model ids come from `.env` with sensible defaults checked against OpenRouter's live model list when wiring.
- Tool calls use the shared tool definitions; the adapter maps them to the API's function-calling format.

### Driver 2: subscription (`brain/subscription/`)

One small shared session/driver interface; three thin adapters:

- **Antigravity (`agy`)** and **OpenCode** — both ship an **ACP** stdio server (`agy acp`, `opencode acp`). One ACP client handles persistent sessions, streaming updates, permission responses, and exposes N tools to the session as an MCP server. If we adapt ACP/session code from T3 Code, credit it in `THIRD_PARTY_NOTICES.md`.
- **Claude Code** — official Claude Agent SDK / session interface (persistent session, streaming, tools). Exposes the same N tools via an in-process MCP server.
- All three receive the approved prompts as their instructions and the same real vault context. No coding-tool filesystem freedom is assumed: N's tools are the only actions Narvis needs.
- The harness process runs with a working directory that is not personal data; personal data is reached only through N's tool handlers.
- `.env` picks which harness; UI never shows or chooses the driver.

### Failure and validation

- Every model output that changes app state (directions, outfits, item descriptions, tool args) is validated by code before saving. An outfit may contain only existing approved item ids.
- If a driver fails, the UI shows a quiet plain error and keeps existing data; no half-written items or outfits.
- Both drivers must pass the same contract checks (one text turn, one tool call, streamed outfit). If a harness cannot be driven reliably, say so plainly and fix it before declaring Spike 1 done.

## 7. Prompts to draft (creator approval before writing)

Each will be proposed as a short Markdown file using goal + real context + hard constraints + what failure looks like; no persona costumes or rigid scripts.

| File | Job |
|---|---|
| `prompts/narvis.md` | Who Narvis is and how he speaks: dry, candid, specific, never sycophantic; includes the non-negotiables from the spec without hardcoded task instructions. |
| `prompts/daily-brief-directions.md` | Greet, read the day/context, propose fresh editable style directions from the real closet (no fixed list, no fake items). |
| `prompts/daily-brief-outfits.md` | Build outfits for the chosen directions, one at a time, using only real items; short honest note on why each works; inspect vivid notes/photos as needed; no try-on judgment. |
| `prompts/freeform-cat.md` | Chat about outfits/closet/taste; use the small tool set to act on what the person says; respect the current outfits and vault truth. |
| `prompts/item-description.md` | Write short label + vivid tailor's notes (fit, fabric, true color, vibe/condition) from the photos; truth over flattery, state uncertainty instead of inventing. |
| `prompts/image-cleanup.md` | Image-edit instruction for background removal/tidy-up while preserving true color, cut, fabric, and imperfections. |

The prompts loader reads these files by name, fails clearly if one is missing, and no model-facing text lives in TypeScript.

## 8. Daily Brief goes live

**Mode 1 (the plan):**

- Reads approved vault items + profile/taste note if non-empty + the creator's typed context. No weather lookup.
- Streams a real greeting and five editable style directions. Edit, delete, add your own, and ask for one more all update the live state locally; "ask for more" calls Narvis. No skip button.
- Saves the current plan in the brief file so a refresh does not lose it.

**Mode 2 (the outfits):**

- Clicking **Build outfits** turns the chosen directions into real outfits, streaming **one card at a time** as each is ready. Each card is a top-to-bottom stack of real cleaned photos of the actual garments, with Narvis's short note.
- No try-on in Spike 1: the try-on view stays parked/inactive rather than faking a render.
- The rating slider stays visibly parked/inactive in Spike 1 (it must not claim a score was logged when Spike 2 persistence is not built yet).
- Outfits and current chat are saved in the vault; chosen/current state survives restart.

## 9. Freeform Cat goes live

- Docked chat calls the Brain Adapter with the approved `freeform-cat` prompt, current outfits, a Closet summary, and the four tools.
- Text streams into the chat; tool calls run behind the scenes and emit events so the affected outfit card updates live with the existing Swarm Rebuild/fog motion.
- Swap behavior matches the V0 mock's principle: the old note no longer applies, so the card says plainly that the swap was the person's and the note was built on the old piece.
- Chat history for the current day is persisted as plain JSON. Narvis cannot change anything outside the four tools.

## 10. What stays parked from V0

To avoid lying to the creator while they use real clothes:

- No fake Closet items, canned directions/outfits, or canned chat replies on the real path.
- Profile chat, Taste Note editing, "This is wrong", rating persistence/interview, and try-on remain out of the Spike 1 flow; their screens either show empty real state or clearly say they arrive later.
- The V0 mock files can remain for reference during the transition, but nothing real depends on them.

## 11. Build order

Matches the roadmapped 0.2.0 tasks:

1. **Vault local storage** — files, validation, approve flow, tests.
2. **Brain Adapter core + OpenRouter driver** — shared interface, bridge/socket, streaming, tool mapping, image edit + vision description; test mode first.
3. **Local server bridge** — small HTTP/SSE server, upload handling, env config, `.env.example`, one-command dev run.
4. **Prompt loader + approved prompts** — loader code now; prompt files only after creator approval.
5. **Single-photo intake** — real upload → cleanup → description → review → approve, real photos in Closet.
6. **Live Daily Brief** — Mode 1 directions and Mode 2 streaming garment-stack cards, persistence.
7. **Freeform Cat tools** — four tools, live card updates, shared by both drivers.
8. **Subscription driver for all three harnesses** — ACP client (Antigravity + OpenCode) and Claude adapter; T3 notice if code adapted; contract checks on all three.

Build OpenRouter end-to-end first so the rest of the app can be tested without waiting on harness quirks, then bring the three subscription harnesses through the same contract.

## 12. Verification checklist

- `npm run build` and lint pass in `ui/`; server/vault/brain tests pass.
- Upload real photos → inspect cleaned items → approve → real photos and descriptions appear in Closet; Discard and failure paths work.
- Generate a Daily Brief from real items only; edit/add/delete directions; outfits stream one at a time and only reference real items.
- Tell Freeform Cat to swap a piece in outfit #2 → card updates live and the change survives restart.
- Restart the app → Closet, brief, and chat persist; `.env` and `vault/data/` are untracked.
- Switch `BRAIN_DRIVER` / `HARNESS` in `.env` and confirm the UI is identical and each of OpenRouter, Claude Code, Antigravity, and OpenCode can complete a real turn + tool call.
- Explicitly confirm no fake demo data or fake “logged” ratings appear on the real path.

## 13. Creator approval checkpoints

1. **Prompt drafts:** review and approve the six prompt files before they are written to `/prompts`.
2. **Real clothes test:** upload your own pieces and judge whether Narvis's outfits are things you'd actually wear.
3. **Three harness check:** confirm Claude Code, Antigravity, and OpenCode each run a real Daily Brief turn from your accounts.
