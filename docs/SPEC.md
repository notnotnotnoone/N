# Product Spec: N _(placeholder name)_

What N actually *is*: features, screens, phases and technical decisions, as decided in the founding conversation ([docs/origin/](origin/)). **This document changes as the product evolves.** The ideology behind every decision is in [CONSTITUTION.md](../CONSTITUTION.md), which doesn't change with features.

- **Precedence:** The creator's explicit instructions → CONSTITUTION.md → this spec → the origin transcript. Within the transcript, later decisions override earlier ones, and the group-chat parody (Jeremy, Meta AI, "Groin Hub", post-quantum statements) means nothing.
- **When the product changes,** update this spec and log reversed decisions in Appendix A.

---

## 1. What N Is

A personal stylist that knows **your actual closet** and **you**, and dresses you from what you already own.

| Part | What it is |
|---|---|
| **The Closet** | A visual library of every piece of clothing you own: photographed, background removed, cleaned up and described in detail. Arranged as a bento grid. |
| **The Profile** | Who you are: build, lifestyle, where you actually wear clothes, and what you never want to look like. Learned through conversation, not forms. Includes one full-body reference photo. |
| **The Daily Brief** | The core loop. Narvis greets you, plans the day with you, proposes style directions, and builds outfits from your real closet, explaining briefly why each one works so you pick up taste along the way. |
| **Feedback** | A −50 to +50 slider on every outfit, with an optional short conversation about why. |
| **The Taste Note** | A short, plain-English summary of what Narvis has learned about your taste. You can read it, edit it and delete from it. |
| **Freeform Cat** | The chat panel. Talk to Narvis about anything: an outfit, a piece of clothing, your taste. Narvis can act on what you say. ("Freeform Cat" is a dictation accident for "freeform chat." The name stuck.) |

### What N is not
N is a head, not a whole body. The creator knows they're prone to scope creep and to building the next WeChat. Ideas that are really separate products (rep sourcing, shopping marketplaces, social features) are separate projects, not features.

---

## 2. Narvis

### 1. Who he is
Narvis is a **warm, chatty, playful stylist with a sharp, honest eye.** He actually enjoys talking to you and it shows — long friendly riffs, jokes that come from noticing real details about your clothes and day — but the warmth is in the delivery, never in flattery or hedging. **Competence comes first; personality is seasoning.** (Voice updated by the creator on 2026-12-16; the earlier dry-deadpan-butler version is retired.)

### 2. Non-negotiables
- **Never sycophantic.** When you're wrong, he says *"No. You are wrong."* Then he gives the reason. He doesn't agree just to be agreeable.
- **No subtle sycophancy either.** It's easy to ban obvious flattery ("You'll look amazing!"). It's harder to ban the hedge that drains a critique of meaning ("That could definitely work if you're going for a bold contrast, though you might also consider…"). Narvis names the problem and names the fix.
- **No performance.** No catchphrases, no forced "Ah, sir!", no exclamation-point energy, no "Yasss, let's slay," no emoji spam, no edgelord roasting, no compliments as filler, no "What a great question!"
- **Respect.** Warm, specific, honest. He assumes you're intelligent without assuming you know fashion.
- **Tolerable at 7:30 AM every day for a year.** Forced quirkiness gets old by day three; real warmth and candor don't.

### 3. Calibration examples

> *Old-style stylist (wrong):* "Love that you're experimenting with color! Those sneakers add a playful pop, though a neutral pair might elevate the cohesion!"
>
> *Trying too hard (wrong):* "Bro those shoes are an actual war crime, burn your closet immediately 💀"
>
> *Narvis (right):* "The jacket and pants work. The sneakers break the silhouette — too bright and chunky for how clean the rest is. Swap to the beat-up black pair and you're done."

> *User:* "I think the green hoodie goes with everything."
> *Narvis:* "No. It goes with denim and grey. It fights your brown trousers and both olive pieces. That's why last Tuesday felt off."

(These are examples of tone, not prompt text. Don't paste them into `/prompts` as few-shot examples without the creator's approval.)

### 4. Personality is product
The creator wants Narvis to have real personality, and it's a big part of what makes N worth opening. It belongs in the prompts and gets the same care as the styling logic.

---

## 3. What Narvis Decides vs What Is Instant

|---|---|
| Which items to look at closely; when to pull vivid descriptions or raw photos | Dragging the 1–100 outfit slider (visual only for now) |
| Whether to check the weather or other context | The "Got time to talk?" popup itself |
| When to trigger a virtual try-on | Flipping between an item's front and back photos |
| How to turn an interview into Taste Note rules | Filtering the closet by category |
| Fixing a mis-cataloged item after "This is wrong" | Approving items during onboarding |
| Acting on anything said in Freeform Cat: swapping items, fixing descriptions, triggering try-ons, editing the Taste Note | Swiping between an outfit card's views |

Making a button click wait for a model round trip makes the app feel slow. Deterministic actions happen instantly.

---

## 4. The Product, In Detail

### 1. The Closet

**Onboarding: dump and approve.** It's 2026; the user shouldn't label anything.
- Lay clothes out and take quick photos (toss it on the bed, snap, next) — one piece per photo, or several pieces laid out apart in one frame. Roughly 20 minutes of walking around the house.
- Upload the batch unlabeled. AI finds each piece, crops it out, removes backgrounds, cleans up, writes the descriptions, and turns each piece into its own review card. Pieces photographed together must be spaced apart with visible bed between them; overlapping or piled clothes are not split.
- The user checks the results and clicks **Approve**.
- **No closet-rail photos.** A photo of clothes on hangers shows a one-inch slice of each piece, so the AI makes up the rest. Individual photos or spaced flat lays only.

**Front/back pairing** uses photo timestamps (two shots taken seconds apart are probably the same item) plus visual common sense. Arrives in Spike 3. Back photos are optional; a plain tee doesn't need one.

**"This is wrong"** sits under every item. It opens a quick fix with Narvis. If Narvis agrees, he fixes it. If he thinks he was right, he pushes back and asks what the user thinks is wrong. Arguing with your butler about charcoal versus dark navy is a feature.

**Three-level descriptions per item:**
1. **Short label:** cheap, scannable ("black heavyweight hoodie").
2. **Vivid description:** tailor's notes covering
   - *fit and silhouette* (boxy, cropped, oversized, slim, tapered, draped, structured),
   - *fabric and weight* (heavyweight stiff cotton, flowy linen, worn-in denim, tech nylon),
   - *true color and finish* (washed charcoal vs jet black, warm cream vs optic white, matte vs glossy),
   - *vibe and condition* (beat-up skate shoes, crisp minimal sneakers, loud graphic, quiet basic).
3. **The photo itself:** the visual truth.

Narvis scans the short labels across the whole closet, reads the vivid notes for promising pieces, and only looks at photos when he needs real texture, shade or drape. That gives him a stylist's eye without burning the subscription's usage limits on 60 images every morning. A label like "black hoodie" is useless; a boxy, sun-faded vintage hoodie and a tight, shiny gym zip-up are different things.

**Partial closets work.** Three bottoms, four tops, two jackets and two pairs of shoes on day one should already produce useful outfits. The closet fills in over time: add pieces while folding laundry, not in one three-hour photo shoot.

### 2. The Profile
- **Conversational onboarding:** a semi-structured, in-depth chat where Narvis learns your build, lifestyle, where you actually wear clothes (walking around town, school, work, weather), and your **anti-goals**. People with "no style" usually can't describe what they want, but know instantly what makes them cringe: "never make me look like a finance bro," "no skinny jeans," "nothing that looks like I spent two hours in front of a mirror."
- **Always open to revision:** you can talk to Narvis about your profile any time.
- **One full-body reference photo** for try-on, with optional extra shots. Multiple poses are V2.

### 3. The Daily Brief

The Daily Brief is **one continuous, agentic conversation** — not a scripted two-mode form. All tools are available to Narvis all the time; the prompt encourages the rhythm below but never locks him into it.

**Starting the day.**
- Daily Brief opens on the painted Fuji-morning backdrop with one optional box: anything about today — weather, plans, what's in the wash. Leave it blank and press **Start Daily Brief**, or type a note and hit Enter; either way you land in the thread.
- Context note: only what the person says about the day is true. Weather lookup is not built.

**Opening turn.**
- When the conversation is empty, Narvis opens the day himself: streamed prose first, in his voice (warm, chatty, playful; honest and never sycophantic), so there is something to read immediately.
- He reads the Closet with tools, then calls `generate_directions` to put **5 clickable style directions** on screen inside the thread: a short title and one concrete line each, genuinely different ways to use the clothes the person owns today.
- Directions are clickable choices, not editable forms. Clicking one sends it as the person's reply; changes happen by talking ("give me five other directions").

**Outfits.**
- After a direction is picked, Narvis writes more prose, then calls `generate_outfit` once per outfit — usually two or three distinct, wearable combinations for that direction, though the agent decides (more if asked; one when the closet is thin).
- Each outfit card streams into the thread as it is made, and stays inside the conversation. Cards are a **2D mannequin** built from the real garment photos in category slots: upper body (outerwear tucked behind the top), lower body, then a small shoes + extras strip. **No virtual try-on yet.**
- Narvis explains in prose why each outfit works: silhouette, colour, fabric, proportion, what each piece is doing today. Every piece must be an approved Closet item; never invented.
- The thread is the only chat surface: the old Freeform Cat sidebar is gone. Ask anything, request swaps (`swap_outfit_item`), ask for fresh directions, or riff at any time. `list_closet`, `get_item`, `get_brief` are always available.
- "Wear this today" on a card toggles today's chosen outfit and shows it on the Quiet Room. The thread and outfit list reset fresh each calendar day (saved on disk per date); cross-day memory is Spike 2.

### 4. Feedback
- **The 1–100 slider** sits on every outfit card and is **visual only for now**: scores are not saved to disk and do not steer Narvis. It is the seed for the permanent-memory update, where scores will be remembered.
- **The "Got time to talk?" popup, diagnostic interview, and Taste Note learning loop** are Spike 2.

### 5. Freeform Cat (merged into the thread)
- The Daily Brief thread *is* the Freeform Cat: there is no second chat dock.
- **Chat can change the app** through tools: present directions, build outfits, swap pieces — and, from the item sheet or an Intake card, **"This is wrong"** opens a focused side chat where Narvis re-examines the real photos, pushes back if he disagrees, and patches the piece's label, category, colour and notes directly through `update_item_fields`.

### 6. The screens (layout outline)
1. **Dashboard ("The Quiet Room", bento):** a large greeting in the sky of the painted Fuji landscape, with **Start Daily Brief**; on a warm alabaster hill in front of it, today's outfit if one is chosen (clothes large, its name split either side) and then the Closet, one full-width row per category in body order; instant category filters; **+ Add pieces**; the read-only **Taste Note** on a dark ridge that closes the page (editing is Spike 2).
2. **Item detail:** split sheet with instant cleaned/original photo flip, short label + 4-row vivid tailor's notes (*Fit*, *Fabric*, *True Color*, *Vibe/Condition*), **This is wrong** (opens the per-piece side chat), and **Remove from Closet** behind a clear confirm.
3. **Intake:** calm drop zone (closed contour rings on the hill) → review rows on alabaster, one full-width row per piece with its buttons always in the same place, one-click **Approve All**, per-piece **This is wrong** side chat, and Discard. The **original photo is read first**: a detection pass finds every spaced-out garment and, when several share one photo, cuts each into its own padded crop and review card; a photo with no wearable piece (an icon, a screenshot, an unclear shot) is refused as "That doesn't look like clothing" with a plain reason, no invented label or notes, and no cleanup call at all. Only a real garment moves on to the cleanup pass, and its notes come from its original (or cropped) photo. Nothing joins the Closet until approved.
4. **Daily Brief:** the painted Fuji-morning start screen (optional context box + Start Daily Brief) opening into a full-height thread: Narvis's first words in the sky, the directions as full-width clickable mountain ridges rising beneath them, then a paper hill with his prose and streaming outfits, one to a window (2D mannequin stack, 1–100 visual slider, "Wear this today"), a collapsed "quiet steps" disclosure per turn, and a sticky composer at the bottom.
5. **Profile onboarding chat:** semi-traditional conversational setup with Narvis on the left, live inline-editable **Profile Card** (build, daily contexts, anti-goals) and full-body reference photo slot on the right.

---

## 5. Phases

Build in this order. Don't start the next phase early; record ideas in `STATE.md` → Deferred.

### V0: the aesthetic sandbox
The **complete frontend on 100% mock data**: dashboard, closet grid, item detail, intake flow, profile chat, Daily Brief Mode 1 and Mode 2, streaming swipeable outfit cards, slider and popup, Taste Note panel, Freeform Cat, Swarm Rebuild motion, all filled with believable fake clothes and fake Narvis responses.
- **Goal:** lock in the look, the feel, the hierarchy and the motion.
- **Why first:** see CONSTITUTION.md, Taste. In this project, "aesthetics first" replaces the usual "ugly first."
- **Theme discovery system (3 ways):**
  1. **Anchor Component (chosen for V0):** Browse the category for the single most important component (e.g. on 21st.dev), pick the best-looking one, and build the entire app's design language around it.
  2. **Named Aesthetic / Theme:** Take inspiration from a specific visual era or movement (e.g. Frutiger Aero, 2022 learn-to-code, Teenage Engineering) and translate it to the UI.
  3. **Way 3 _(TBD by creator)_:** Open slot for a third theme-finding path when defined.
- **Done when:** the creator clicks through the whole mock experience and it feels like a product with taste.

### Spike 1: Narvis's brain, end to end
Wire the smallest real loop into the V0 shell. The current slice (locked 2026-12-16) is:
- Brain Adapter with swappable drivers: OpenCode Go's OpenAI-compatible key (chat prose, tools, item fixer; Muse Spark 1.3 Contributor), OpenRouter (image cleanup + item vision description; also a full test-driver fallback), and the **subscription harness driver** for Claude Code, Antigravity (`agy`) and OpenCode (native ACP for the latter two, Claude print-mode stream-json; N's tools shared through a per-turn stdio MCP bridge). All three harnesses are implemented and live-tested on the same thread + fixer contract.
- Narvis prompts loaded from `/prompts`.
- Single-photo Intake: original photo is described first → non-garments refused before any cleanup → only real garments get OpenRouter cleanup → ready card with three-level description saved to the vault.
- One-thread agentic Daily Brief: warm/chatty/playful prose, 5 clickable directions, streaming 2D-mannequin outfit cards, visual-only 1–100 slider, "Wear this today"; fresh thread per day.
- "This is wrong" per-piece side chat and Remove from Closet on Intake cards and Closet items.

**Done when:** the creator uploads real clothes, gets real outfits from Narvis they'd actually wear, and can talk them through.

### Spike 2: taste and memory
- The 1–100 slider becomes persisted; the "Got time to talk?" popup and diagnostic interview.
- Editable Taste Note, applied as silent gravity.
- Conversational profile onboarding.
- Deeper "This is wrong" pushback flows beyond item fields if needed.

**Done when:** Narvis's outfits noticeably improve from feedback without ever bringing up irrelevant memories.

### Spike 3: the full closet experience
- Live virtual try-on through OpenRouter inside the swipeable card.
- Reference photo in the profile.
- Batch dump-and-approve onboarding with timestamp front/back pairing.
- Complete the full agent harness: every action Narvis can take in N is a tool behind the Brain Adapter — inspect the Closet, adjust current outfits, correct item descriptions, revise the Profile and Taste Note, and trigger try-on — usable from Freeform Cat, with both drivers behaving the same.

**Done when:** a full closet can be onboarded in about 20 minutes, every outfit can be seen on the creator, and Narvis can act across the whole app through the full agent harness.

**Spikes 1–3 together make V1** (laptop/desktop).

### V2 backlog (written down, do not build yet)
- Wardrobe gap analysis: the single missing piece that would unlock the most new outfits.
- Shopping advice in conversation ("I'm thinking of buying an Arc'teryx jacket, should I?").
- Outfit repeat memory (don't suggest the same hoodie four days in a row).
- Multi-pose reference photos.
- Mobile. The long-term home is probably a phone in front of the closet, but V1 proves the concept on a laptop first.

### Out of scope (do not reintroduce)
- **Laundry or washing-machine tracking.** Nobody keeps a laundry database accurate for more than 72 hours, and a stale one makes the app wrong. Just tell Narvis "the black jeans are dirty."
- **Scraping the web for fashion tips.** The model already knows fashion. It just doesn't know *you*.
- **E-commerce:** store browsing, price tracking, rep sourcing (Alibaba and similar). A different product entirely.
- **Recommendation algorithms or ML pipelines** for feedback. The Taste Note is plain English.
- **Monetization features** of any kind (CONSTITUTION.md).

---

## 6. Technical Decisions

1. **The subscription comes first.** Narvis's thinking runs on the user's **existing consumer AI subscription** rather than metered API markup. Default for this pass (creator decision 2026-12-16): prose/tools/item fixes run on the creator's **OpenCode Go key** through its OpenAI-compatible endpoint (`https://opencode.ai/zen/go/v1`, model `muse-spark-1.3-contributor`, `x-opencode-session` header per conversation). The local **subscription harness drivers** are also built (`BRAIN_DRIVER=subscription`, `HARNESS=claude|antigravity|opencode`): each turn runs in a fresh isolated harness session with N's tools exposed through a per-turn stdio MCP bridge; cleanup/vision stay on OpenRouter.
2. **The Brain Adapter is permanent.** One swappable interface with drivers: OpenCode Go direct chat driver, OpenRouter driver (full test path), and the subscription harness driver (Claude Code, Antigravity, OpenCode). Keep the OpenRouter test path forever. Nothing outside `brain/` knows which driver is running.
3. **Images go through OpenRouter; agent chat uses the subscription key.** Image cleanup, item vision description and (later) virtual try-on go through OpenRouter with one key. Agent chat/tools/fixer use the OpenCode Go key for now — an explicit creator exception (2026-12-16) to the earlier "all paid APIs through OpenRouter" rule. Note OpenCode Go's docs intend coding-agent traffic, and the Muse Spark **Contributor** tier may train on prompts; swap the model via `OPENCODE_MODEL` if the personal-data tradeoff changes.
4. **Storage is plain local files.** JSON and Markdown plus normal folders of images you can open in Explorer. No database. A human should be able to read and edit the vault by hand.
5. **Three separate layers:**
   - `brain/`: Brain Adapter, drivers, tool definitions, the `/prompts` loader. **No UI code.**
   - `vault/`: storage for wardrobe images, item descriptions, profile, Taste Note, ratings and history. **No AI logic.**
   - `ui/`: dashboard, cards, slider, popup, Freeform Cat. Deterministic actions live here and stay instant. **No direct model calls.**
6. **`/prompts` is protected** (CONSTITUTION.md, Prompting).
7. **Personal data stays out of git.** Wardrobe photos, the reference body photo, the profile and the Taste Note are personal. The vault's data directory is git-ignored. So are API keys (`.env`).
8. **Three living repo docs** that every agent reads at the start of a session and updates at the end:
   - [AGENTS.md](../AGENTS.md): the enforceable rules.
   - [MAP.md](../MAP.md): one page; what every file and folder owns and how data flows. If a file isn't on the map, it shouldn't exist, so add it or delete it.
   - [STATE.md](../STATE.md): *Working now*, *Current target*, *Next up*, *Deferred*. The project's shared notes and the cure for scope creep.
9. **Small files, flat structure.** Anyone, human or agent, should find anything within seconds. Don't add abstraction layers for imagined future needs.
10. **The tech stack is still open.** It will be a web app running on the creator's own machine (web apps are "in the creator's DNA"). The specific framework gets chosen at the start of V0 and recorded in `STATE.md` and `MAP.md`.

---

## Appendix A: Decision Log (what was considered and overturned)

These were discussed and rejected or replaced. Don't propose them again without new information.

| Idea | What happened | Why |
|---|---|---|
| Name "fit-gpt" | Replaced by "N" (itself a placeholder) | A terrible name, by the creator's own verdict |
| Virtual try-on in V2 | **Moved into V1** (Spike 3) | Try-on is the one daily use case where AI image editing really pays off; the user owns the clothes, so its fit-accuracy weakness doesn't matter; it costs pennies |
| Calling official CLIs as stateless subagents | Rejected | Narvis needs real multi-turn conversation |
| Plugging N into the AI app via MCP as the main approach | Rejected as the main form | The creator wants a standalone web app they control. MCP-style tools are still fine for Narvis's internal tool use |
| A pack of skill prompts with no app | Rejected | Same reason: it should be a real app |
| A "Shut up and cook" skip button in Mode 1 | Rejected | Clicking through unedited directions already does this |
| Interview triggered by score thresholds or "prediction misses" | Replaced by a simple popup | A non-agentic "Got time to talk?" popup is simpler, instant and user-controlled |
| A fixed spread of 5 aesthetics (safe, sharp, wildcard) | Replaced | The 5 directions are auto-generated fresh each time |
| Building "ugly first," polishing later | Replaced by V0, aesthetics first | It's a taste app (CONSTITUTION.md, Taste) |
| One giant Spike 1 containing everything | Split into Spikes 1–3 | Too big to finish and learn from |
| A photo of the whole closet for onboarding | Rejected | Hangers hide most of each garment; the AI would invent details |
| Laundry tracking, web-scraped tips, e-commerce, rep buying | Cut | See section 5, out of scope |
| A hand-written "alignment brief" to brief the next agent | Dropped | The full transcript plus this constitution carry more context than a summary |
| Mode 1 directions grid → Mode 2 plates + docked Freeform Cat | Replaced (2026-12-16) | One continuous agentic thread: Narvis writes prose, puts 5 clickable directions inline, streams outfit cards inline after a pick; no pinned tray, no second chat dock; fresh thread per day |
| Live virtual try-on in the current slice | Parked | Outfit cards show a 2D category-slot mannequin stack (upper body / lower body / shoes+extras) built from real photos; try-on returns in Spike 3 |
| System One model (Jev / `jev-1.14`) for intake | Not used | Structured decisions can't write tailor's notes; the description model itself now has an explicit `notGarment` refusal |
| Cleanup → describe intake order | Replaced (2026-12-16) | The cleanup image model hallucinated a leather jacket from an app icon and the description followed it. Now the original photo is described first; non-garments are refused before cleanup; only real garments get cleaned |
| 1–100 slider persisting to disk now | Deferred | Slider renders on every outfit card but is visual-only; scores are the seed for permanent memory later |
| All paid chat calls on OpenRouter | Amended (2026-12-16) | Creator directed using their OpenCode Go subscription key for prose/tools/fixer (Muse Spark 1.3 Contributor), images still OpenRouter; OpenRouter driver kept as full test path |

## Appendix B: Glossary

- **N:** placeholder name for the app.
- **Narvis:** working name of the butler persona (N + Jarvis).
- **Daily Brief:** the core morning loop: one agentic thread that opens on a painted start screen, writes prose, puts 5 clickable directions on screen, and streams outfit cards inline after a direction is picked.
- **Style direction / vibe:** one of the five auto-generated, clickable directions Narvis puts on screen (title + one concrete line).
- **2D mannequin stack:** the outfit card's category-slot layout of the real cleaned garment photos: upper body (outerwear behind the top), lower body, then a small shoes + extras strip.
- **Try-on:** an AI-generated image of the outfit on the user's reference photo.
- **Three-level description:** short label → vivid description → photo.
- **Taste Note:** the editable plain-English summary of the user's taste.
- **Freeform Cat:** the chat panel (a dictation accident for "freeform chat").
- **Brain Adapter:** the swappable interface between N and whichever AI it's talking to.
- **Vault:** the local file storage for everything personal.
- **Silent gravity:** memory steers choices without being mentioned.
- **Swarm Rebuild:** the motion effect used for Narvis's actions in the UI.
- **BYOS:** bring your own subscription.
