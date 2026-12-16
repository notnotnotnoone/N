# Spike 1 — the agentic Daily Brief pass (locked 2026-12-16)

This pass reshapes the Spike 1 slice. It supersedes the Mode 1 / Mode 2 Daily Brief shape and the Freeform Cat sidebar described in `spike1-narvis-brain.md`; everything else there (vault, prompts firewall, plain-file storage, image work via OpenRouter, no slop) still holds.

**The slice:** toss a real clothing photo into Intake → fix it through "This is wrong" if needed → approve it into the Closet → open Daily Brief → Narvis talks you into an outfit from clothes you actually own → keep talking if you want → "Wear this today".

## Daily Brief

- **Start:** painted mountain backdrop, one optional context box, Start Daily Brief / Enter. Blank is allowed. Submitting enters the thread; Narvis waits for that first move.
- **Thread:** one continuous conversation. The old direction grid, outfit plate strip and docked Freeform Cat are gone — the thread is the only chat surface. Fresh thread and outfit list per calendar day; earlier days stay on disk but are not fed back yet (repeat memory is Spike 2).
- **Opening turn:** Narvis immediately streams warm, chatty, playful prose, then reads the Closet with tools, then calls `generate_directions` to put **5 clickable direction cards** inline in that assistant message.
- **Cards:** directions are clickable choices (changes happen through chat, not inline edit forms). Clicking one marks the card chosen optimistically and appends a short user message, then Narvis writes a little more prose and calls `generate_outfit`. The agent decides how many outfits (prompt nudges 2–3 distinct ones; one when the closet genuinely cannot make a second distinct outfit). Each outfit card streams into the thread inline as its tool call returns, followed by prose about why it works. A direction clicked while Narvis is still finishing the intro is queued and runs the moment that turn lands, so an early click is never lost.
- **Card visual:** 2D mannequin made of the real cleaned garment photos in category slots — upper body (outerwear behind the top), lower body, small shoes + extras strip. No virtual try-on yet. Number, short title, "Wear this today" (toggle saved on today's brief and shown in the Quiet Room), and a **1–100 slider that is visual only** (not saved; seed for permanent memory later).
- **Tools, always available:** `list_closet`, `get_item`, `get_brief`, `generate_directions`, `generate_outfit`, `swap_outfit_item`. The prompt encourages the opening → directions → picked direction → outfits rhythm; it never locks the agent into it.
- **Thread model:** assistant messages store ordered parts (`text` / `directions` / `outfit`) plus tool names for a collapsed "quiet steps" disclosure; directions and outfits live in the day's brief and are referenced by id so swaps update cards in place. `briefs/YYYY-MM-DD.json` + `chats/YYYY-MM-DD.json`.

## Model & API

- Daily Brief prose, tools and the item fixer run on the creator's **OpenCode Go key** through its OpenAI-compatible chat-completions endpoint:
  - base: `https://opencode.ai/zen/go/v1` (configurable `OPENCODE_BASE_URL`), path `/chat/completions`, Bearer auth.
  - model: `muse-spark-1.3-contributor` (`OPENCODE_MODEL`), `reasoning_effort` from `OPENCODE_REASONING_EFFORT` (default `low`).
  - headers: `User-Agent: n-local/0.1`, `x-opencode-client: n-local`, and a stable `x-opencode-session` per conversation (brief date / fixed item id) for routing + prompt cache.
  - `OPENCODE_API_KEY` lives in git-ignored `.env` (copied from the local OpenCode auth file on 2026-12-16).
- Intake cleanup + vision description stay on **OpenRouter** (`OPENROUTER_IMAGE_MODEL`, `OPENROUTER_VISION_MODEL`); the OpenRouter driver also still implements the whole agent contract as the test path.
- Creator-flagged tradeoffs: this is an explicit exception to the "all paid APIs through OpenRouter" rule; OpenCode Go intends coding-agent traffic; **Muse Spark Contributor** is the tier where Meta may train on prompts/completions. Change `OPENCODE_MODEL` if that tradeoff changes.
- **Subscription harness driver (built & live-tested 2026-12-16):** `BRAIN_DRIVER=subscription` + `HARNESS=claude|antigravity|opencode`. Each turn is a fresh, isolated harness session (empty temp cwd): Claude Code via `-p --input-format stream-json --output-format stream-json --include-partial-messages --system-prompt <ours> --setting-sources "" --tools "" --strict-mcp-config --no-session-persistence`; OpenCode (`opencode acp`) and Antigravity (`agy acp`) via native Agent Client Protocol over stdio. N's tools reach every harness through a per-turn stdio MCP helper (`scripts/n-mcp.mjs`) that calls back to the active turn's HTTP bridge (`/api/bridge/<turnId>`, registry in `brain/bridge.ts`), so part/brief events and tool steps are identical to the API drivers. Harness permission requests are auto-selected to an allow option; processes are killed as a tree at turn end (`killTree`); UTF-8 is decoded with `StringDecoder`; OpenCode runs with `OPENCODE_DISABLE_PROJECT_CONFIG=1` + `OPENCODE_DISABLE_CLAUDE_CODE=1`; optional `OPENCODE_ACP_MODEL` / `CLAUDE_MODEL` override the harness model. Image cleanup + item vision description stay on OpenRouter; the fixer passes the item's original + cleaned photos as harness image blocks (Claude stream-json image content / ACP `image` blocks). Live results: OpenCode (~193s start / ~292s direction pick with the user's configured default model), Claude Code (~17s / ~15s), Antigravity (~46s / ~59s); all three also passed the fixer field-patch test. Costs/quota come from the user's own subscriptions.
- **Intake order (fixed 2026-12-16):** the original photo is described first; if it is not a single wearable garment, Intake refuses immediately (`not_clothing`, original photo only — no cleanup call at all). Only real garments get the OpenRouter cleanup pass, and notes always come from the original photo so a hallucinated cleanup can never rewrite what the item is. This was found by live QA: the cleanup model turned an app icon into a leather jacket and the old cleanup-first order described the jacket as real.

## Intake and "This is wrong"

- **Honest refusal:** `prompts/item-description.md` and the driver schema let the description model return `{"notGarment": true, "reason": "..."}`. The original photo is described **before** any image cleanup; Intake then shows "That doesn't look like clothing" with the reason, keeps only the original photo, makes no cleanup call, and offers Try again / Discard — no fake label or notes. Only a real garment moves on to the OpenRouter cleanup pass, and its notes still come from the original photo.
- **"This is wrong":** available on ready Intake draft cards and Closet item sheets (and parked nowhere else). It opens a focused right-hand side chat (`/api/fix`, SSE) with that piece's original + cleaned photos and current fields. `prompts/item-fix.md` tells Narvis to ask what's off when vague, push back when the photos contradict the claim, and patch only wrong fields through `update_item_fields` (label, category, colorName, color, spec.fit/fabric/color/vibe). The sheet closes; the chat transcript is ephemeral; changes persist to `item.json`.
- **Remove from Closet:** in the item sheet behind a clear confirm inline step; deletes the item folder and removes the id from today's outfits (dropping any outfit left empty). Drafts keep Discard.

## Prompts (touched with creator go-ahead for this pass — review welcome)

- Rewritten `prompts/narvis.md` (warm, chatty, playful; no length guidance; honest, never sycophantic).
- Added `prompts/daily-brief-thread.md` (the agentic thread + tool rhythm + failure list) and `prompts/item-fix.md`.
- Updated `prompts/item-description.md` with the non-garment refusal and wording that matches the original-photo-first pipeline (no mention of a cleaned photo being supplied).
- Retired `prompts/daily-brief-directions.md`, `prompts/daily-brief-outfits.md`, `prompts/freeform-cat.md`.
- Untouched: `prompts/image-cleanup.md`.

## 21st.dev inspo pass

- Used the `find` search tool (plus component `show` gallery) only; **no generate/create tool**.
- Reviewed ~64 thumbnails across 8 element searches; shortlisted 15 (12 shown in the gallery): Message Thread (31661), GooseUI Range Slider (52776), Chat Panel (53367), Thinking State (50428), AI Task List (23793), Radio Cards (53725), Choice Cards (49860), Marks Slider (29217), Blur Reveal (18544), Adaptive Sheet (43698), Chat Composer Drawer (45275), Prompt Input (1740), File Upload Caliper UI (47300), Image Preview Dropzone (18045), Streaming Message (43228).
- 21st.dev's free component retrieval was already at its daily limit (2/day), so code for the two favourites (Message Thread, GooseUI Range Slider) could not be pulled today; their interaction/layout patterns were reverse-engineered from the screenshots and restyled to Fuji Morning. Credits in `THIRD_PARTY_NOTICES.md`.

## Out of scope for this pass

Virtual try-on, persisted ratings / permanent memory, Taste Note & Profile editing, onboarding chat, gap analysis / shopping advice, weather tool, repeat memory, front/back batch intake, mobile, Jev, subscription harness drivers (Claude Code / Antigravity / OpenCode ACP).
