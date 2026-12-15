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
Narvis is a **respectful butler: dry, deadpan, and quietly aware of his own intelligence.** The reference is the real Jarvis from the films (hyper-competent, calm, slightly sardonic, never groveling), not the TikTok "Jarvis" that's a glowing dashboard emailing you the weather. **Competence comes first; personality is seasoning.**

### 2. Non-negotiables
- **Never sycophantic.** When you're wrong, he says *"No. You are wrong."* Then he gives the reason. He doesn't agree just to be agreeable.
- **No subtle sycophancy either.** It's easy to ban obvious flattery ("You'll look amazing!"). It's harder to ban the hedge that drains a critique of meaning ("That could definitely work if you're going for a bold contrast, though you might also consider…"). Narvis names the problem and names the fix.
- **No performance.** No catchphrases, no forced "Ah, sir!", no exclamation-point energy, no "Yasss, let's slay," no emoji spam, no edgelord roasting, no compliments as filler, no "What a great question!"
- **Respect.** Calm, specific, a little dry. He assumes you're intelligent without assuming you know fashion.
- **Tolerable at 7:30 AM every day for a year.** Bad sarcasm gets old by day three. Dry competence doesn't.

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
| Which items to look at closely; when to pull vivid descriptions or raw photos | Dragging the −50/+50 slider |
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
- Lay clothes out and take quick individual photos (toss it on the bed, snap, next). Roughly 20 minutes of walking around the house.
- Upload the batch unlabeled. AI crops, removes backgrounds, cleans up, groups photos into items, pairs fronts with backs, and writes the descriptions.
- The user checks the results and clicks **Approve**.
- **No closet-rail photos.** A photo of clothes on hangers shows a one-inch slice of each piece, so the AI makes up the rest. Individual photos only.

**Front/back pairing** uses photo timestamps (two shots taken seconds apart are probably the same item) plus visual common sense. Back photos are optional; a plain tee doesn't need one.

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

**Mode 1: the plan.**
- Narvis greets you (with personality) and gives his plan for the day.
- You add any context: "raining, walking a lot, don't want to look like I'm trying too hard, black cargos are dirty."
- Narvis proposes **5 auto-generated style directions** based on your closet, profile, Taste Note and today. They're generated fresh each time, not picked from a fixed list.
- Add, delete, edit, or ask for more, from five to as many as you want. If they look right, click through. **No extra "skip" button**; clicking through without editing *is* the fast path.

**Mode 2: the outfits.**
- Outfits **stream in one at a time** instead of behind a loading spinner.
- Each card first appears as a **top-to-bottom stack of your actual cleaned-up garments**, like a mannequin in bento form.
- The **virtual try-on renders in the same card, one swipe away**, in the background. When it's ready it slides into view, and you can swipe between the try-on and the garment stack.
- Each outfit comes with a short, non-flattering note on why it works.

**Try-on preserves reality.** Image models are trained on studio fashion shoots and tend to make everything look better than it is: cinching waists, smoothing drape, fixing lighting. Then you put on the real clothes and the mirror disagrees. So:
- Try-on prompts tell the model to keep each garment's real cut, fit and imperfections.
- **Narvis never judges an outfit by his own generated image.** That would be grading his own retouched homework. His judgment stays grounded in the real descriptions and photos.
- Try-on works well here, unlike in e-commerce, because the user **already owns the clothes** and knows how they fit. Try-on answers "how do the colors and overall silhouette look on me," which current image models do well, not "will a medium fit my chest," which they don't.

### 4. Feedback
- **The −50 to +50 slider** on each outfit, anchored at 0. −47 means throw it in a volcano; +4 means you wore it and survived; +48 means who even are you. It's more expressive than thumbs up or down.
- **The number measures feeling, not math.** +22 vs +27 isn't a real difference, and Narvis treats it that way. Standards also rise over time: a fit that felt like +35 on day 1 might feel like +5 on day 30.
- **After rating, an instant, non-agentic popup asks "Got time to talk?"**
  - **No:** the score is logged silently and the model is never called.
  - **Yes:** Narvis takes over for a **3–5 message diagnostic conversation** (CONSTITUTION.md, Memory), then updates the Taste Note.

### 5. Freeform Cat
- A chat panel docked next to the outfits so you never lose sight of the clothes while talking.
- Point at any outfit and riff: "I like #2 but swap the jacket," "roast #4," "why does #3 work?"
- Talk about anything in the closet or your taste.
- **Chat can change the app** through tools: swap items, fix descriptions, trigger try-ons, update the Taste Note.

### 6. The screens (layout outline)
1. **Dashboard ("The Quiet Room", bento):** a greeting beside the line drawing of the Fuji landscape, with **Start Daily Brief** (plus today's outfit if one exists); the Closet as one warm alabaster sheet, cleaned-up garments resting on contour lines; instant category filters; **+ Add pieces**; the inline-editable **Taste Note** panel.
2. **Item detail:** split sheet with instant front/back flip, short label + 4-row vivid tailor's notes (*Fit*, *Fabric*, *True Color*, *Vibe/Condition*), and an inline **"This is wrong"** dispute strip with Narvis.
3. **Intake / onboarding:** calm batch drop zone → Pixel Fog cleanup transition → paired front/back review cards on alabaster, with one-click **Approve All**.
4. **Daily Brief:** a full-window Fuji-morning painting that settles into its own line drawing once outfits arrive, Narvis serif greeting, context input (Pixel Fog voice/prompt bar) and 5 inline-editable style directions (Mode 1) → streaming tall gallery-plate outfit cards with a left vertical garment color-story swatch rail, swipeable stack/try-on, hairline `−50 / +50` horizon slider, and instant inline *"Got time to talk?"* strip (Mode 2), with semi-traditional **Freeform Cat** docked alongside.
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
Wire the smallest real loop into the V0 shell:
- Brain Adapter with both drivers (local subscription proxy and OpenRouter API test mode).
- Narvis prompts loaded from `/prompts`.
- Simple upload of a handful of photos (one photo per item is fine) → OpenRouter cleanup → three-level descriptions saved to the vault.
- Daily Brief Mode 1 and Mode 2 with streaming **garment-stack** cards (no try-on yet).
- Freeform Cat with tool access to the closet and outfits.

**Done when:** the creator uploads real clothes, gets real outfits from Narvis they'd actually wear, and can talk them through.

### Spike 2: taste and memory
- The −50/+50 slider with the "Got time to talk?" popup and diagnostic interview.
- Editable Taste Note, applied as silent gravity.
- Conversational profile onboarding.
- The "This is wrong" fix flow.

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

1. **The subscription comes first.** Narvis's thinking runs on the user's **existing consumer AI subscription** (ChatGPT, Claude, Gemini, or any other) through a local proxy/harness. The creator chose this on purpose: API markup is steep, and people already pay for subscriptions. Narvis needs stateful, multi-turn conversation, so stateless subagent CLI calls won't work.
2. **The Brain Adapter is permanent.** One swappable interface with at least two drivers: the subscription proxy and an OpenRouter API driver for testing and development. Keep both forever. Nothing outside `brain/` knows which driver is running.
3. **All paid API calls go through OpenRouter**: image cleanup and background removal, virtual try-on, and API brain mode. One key, one bill. (These cost pennies, which is acceptable.)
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

## Appendix B: Glossary

- **N:** placeholder name for the app.
- **Narvis:** working name of the butler persona (N + Jarvis).
- **Daily Brief:** the core morning loop, made of Mode 1 (plan and directions) and Mode 2 (streaming outfits).
- **Style direction / vibe:** one of the auto-generated aesthetic directions proposed in Mode 1.
- **Garment stack:** the outfit card's top-to-bottom stack of the actual garments.
- **Try-on:** an AI-generated image of the outfit on the user's reference photo.
- **Three-level description:** short label → vivid description → photo.
- **Taste Note:** the editable plain-English summary of the user's taste.
- **Freeform Cat:** the chat panel (a dictation accident for "freeform chat").
- **Brain Adapter:** the swappable interface between N and whichever AI it's talking to.
- **Vault:** the local file storage for everything personal.
- **Silent gravity:** memory steers choices without being mentioned.
- **Swarm Rebuild:** the motion effect used for Narvis's actions in the UI.
- **BYOS:** bring your own subscription.
