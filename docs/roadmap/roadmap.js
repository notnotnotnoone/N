window.ROADMAP_DATA = {
  "schema": 4,
  "project": "N (Placeholder)",
  "now": "Locking in the real name and building V0 (the 100% mock-data aesthetic sandbox)",
  "prd": "docs/SPEC.md",
  "repo": "https://github.com/notnotnotnoone/N",
  "updated": "2026-12-24",
  "activeRelease": "0.1.0",
  "highways": [
    {
      "id": "foundation",
      "title": "Foundation & Docs",
      "areas": [
        "docs",
        "naming",
        "ops"
      ]
    },
    {
      "id": "ui",
      "title": "UI & Motion",
      "areas": [
        "ui",
        "motion",
        "design"
      ]
    },
    {
      "id": "brain",
      "title": "Brain & Prompts",
      "areas": [
        "brain",
        "prompts",
        "tools"
      ]
    },
    {
      "id": "vault",
      "title": "Vault & Data",
      "areas": [
        "vault",
        "intake",
        "memory"
      ]
    }
  ],
  "releases": [
    {
      "version": "0.1.0",
      "status": "next",
      "title": "V0: The Aesthetic Sandbox",
      "text": "V0 delivers the complete desktop web frontend running entirely on believable mock data before a single real AI call is wired. Guided by Article X of the Constitution, taste is not a polish pass—the dashboard bento, closet grid, item detail flip view, dump-and-approve intake, profile chat, Daily Brief Mode 1 and Mode 2 streaming swipeable outfit cards, -50 to +50 slider, instant popup, Taste Note panel, Freeform Cat, and Swarm Rebuild motion are locked in first. V0 is done when the creator clicks through the entire mock experience and it feels unmistakably like a product with taste."
    },
    {
      "version": "0.2.0",
      "status": "planned",
      "title": "Spike 1: Narvis's Brain, End to End",
      "text": "Spike 1 wires the smallest real end-to-end styling loop into the V0 shell while keeping ui, brain, and vault strictly separated. It introduces plain local-file vault storage, the permanent Brain Adapter supporting both the local consumer subscription proxy and the OpenRouter API test driver, and the protected Markdown prompt loader in /prompts. Simple single-photo garment uploads run through OpenRouter cleanup and three-level descriptions, powering live Daily Brief Mode 1 and Mode 2 garment-stack streaming alongside tool-enabled Freeform Cat actions."
    },
    {
      "version": "0.3.0",
      "status": "planned",
      "title": "Spike 2: Taste & Memory",
      "text": "Spike 2 gives the stylist memory that acts as silent gravity rather than trivia-quiz recall. The -50 to +50 outfit slider logs instantly to the vault without waiting on a model, followed by an instant non-agentic popup offering a three-to-five message diagnostic interview when the user wants to talk. Conversations distill into the plain-English, user-editable Taste Note, alongside conversational profile onboarding focused on real lifestyle and anti-goals, plus the argumentative This is wrong item-correction flow."
    },
    {
      "version": "1.0.0",
      "status": "planned",
      "title": "V1: The Full Closet Experience (Spike 3)",
      "essay": [
        "The 1.0.0 release completes V1 on laptop and desktop by pairing Narvis's styling brain and memory with the full real-world closet workflow. Up through Spike 2, the product proves that a deadpan, honest butler grounded in three-level tailor descriptions and plain-English Taste Notes can build outfits the creator actually wants to wear from a handful of uploaded pieces. Spike 3 closes the remaining gap between a working prototype and a daily morning habit by adding reality-preserving virtual try-on, a full-body reference photo in the local profile, and effortless twenty-minute batch closet onboarding. Every screen designed in V0 is now alive with real clothes, real memory, and real visual feedback.",
        "Virtual try-on is deliberately placed inside V1 because it solves a genuinely different problem here than in e-commerce. Online shopping try-on fails because shoppers do not know whether a garment will fit their shoulders, chest, or waist, and image models cannot measure fabric stretch or seam allowances. Here, the user already owns every piece in the closet and knows how it fits; try-on only needs to show how colors, proportions, and silhouettes come together on their own body. In the Daily Brief, each outfit still streams in immediately as a bento garment-stack of real cleaned-up pieces while the OpenRouter try-on image renders in the background one swipe away. Critically, try-on prompts enforce real cut, real drape, and honest imperfections rather than studio lookbook retouching, and Narvis is strictly barred from grading his own generated homework—his styling judgment stays anchored to real garment descriptions and source photos.",
        "Onboarding is built around Article IX of the Constitution: AI handles the drudgery while the person approves. Instead of forcing hours of manual tagging or accepting blurry closet-rail photos that show one-inch slices of fabric and force models to hallucinate the rest, the creator tosses individual pieces on the bed, snaps quick photos while walking around the room, and dumps the unlabeled batch into the intake flow. The pipeline uses photo timestamps alongside visual common sense to pair optional back shots with front shots, removes backgrounds, cleans up lighting through OpenRouter, and generates scannable short labels plus vivid tailor's notes ready for one-click approval. Partial closets work from day one so the wardrobe can grow naturally while folding laundry rather than requiring a single three-hour marathon.",
        "The 1.0.0 release also completes the full agent harness. Every action Narvis can take in N is exposed as a tool behind the Brain Adapter, with the same behavior whether the subscription driver or the OpenRouter driver is running. Freeform Cat can inspect the Closet, swap or adjust pieces in the current outfits, correct an item description when the person agrees, revise the Profile and Taste Note, and trigger try-on generation. Tools change real vault data and the live screen, so chat is a collaborator rather than advice off to the side. Narvis never judges a generated try-on image, and every memory change stays visible and editable by the person.",
        "Together, V0 and Spikes 1 through 3 realize the founding Constitution without a single piece of AI slop: zero vector databases, zero RAG pipelines, zero laundry trackers that rot after seventy-two hours, and zero monetization clutter. Personal photos, reference images, profiles, and Taste Notes live privately in human-readable local files outside Git, while the swappable Brain Adapter keeps the product independent of any single AI vendor by preserving both the subscription driver for Claude Code, Antigravity and OpenCode and the OpenRouter API test driver. V1 is complete when the creator can onboard a real closet in roughly twenty minutes, open the Daily Brief at 7:30 AM, swipe to see every proposed outfit truthfully on themselves, trust the calm, candid advice enough to use it every morning, and have Narvis act across the app through the full agent harness."
      ]
    },
    {
      "version": "2.0.0",
      "status": "planned",
      "title": "V2: Deep Wardrobe & Mobile",
      "essay": [
        "The 2.0.0 release is the deliberately deferred horizon recorded in Section 5 of the product spec so that promising future ideas never derail V0 or V1. Once the core laptop experience is proven through weeks of real daily use, V2 expands the stylist from morning outfit assembly into long-term wardrobe intelligence and pocketable front-of-closet access. Every addition still passes through the constitutional test before a single line of code is written: does it solve a real problem the creator actually has, in the simplest durable way possible, without turning a sharp styling tool into a bloated lifestyle super-app or compromising the quiet, gallery-clean restraint that makes the software trustworthy.",
        "On the intelligence side, V2 introduces wardrobe gap analysis and conversational shopping advice grounded strictly in the real local vault. Rather than scraping fashion blogs, chasing micro-trends, or embedding affiliate shopping feeds, the stylist inspects the actual closet and identifies the single missing piece—a specific trouser silhouette, neutral outer layer, knit texture, or everyday shoe—that unlocks the highest number of strong new combinations with clothes already owned. When the creator considers buying something new, Freeform Cat becomes an honest, unsycophantic sounding board that checks whether the candidate fills a genuine gap or merely duplicates three jackets already hanging in the closet. Alongside that, lightweight outfit repeat memory quietly prevents suggesting the exact same hoodie four days running while respecting Article VI's silent-gravity principle.",
        "On the visual side, V2 upgrades virtual try-on fidelity with multi-pose reference photos in the profile so silhouettes, trouser breaks, and layering proportions can be checked from more than one angle without turning setup into a tedious studio shoot. Even with richer visual previews, the core rule of Article VIII remains non-negotiable: generated previews exist to inform the person's eye about real clothes they already own, never to flatter, retouch away fit flaws, or override ground-truth garment notes. Plain local storage remains the backbone so the vault stays portable, transparent, git-ignored, and readable directly from disk without vendor lock-in or opaque databases.",
        "Finally, V2 brings the experience to mobile—the natural long-term home for a styling companion used while standing directly in front of a real closet at 7:30 AM. Rather than building mobile prematurely while interaction patterns, motion language, and prompts are still evolving on desktop, V2 adapts a battle-tested Daily Brief, instant -50 to +50 slider, non-agentic feedback popup, and quick-snap garment intake to a fast phone-first workflow that works cleanly with one hand. The mobile client still talks through the exact same Brain Adapter and local-first vault boundary so nothing becomes coupled to a cloud SaaS backend. Everything stays strictly within constitutional boundaries: no social feeds, no e-commerce marketplaces, no rep sourcing, no laundry-tracking databases, and no opaque recommendation algorithms—just a calm, honest, high-taste stylist that lives right where you get dressed."
      ]
    }
  ],
  "releasePlans": {
    "0.1.0": {
      "title": "V0: The Aesthetic Sandbox",
      "goal": "Lock in the real product name, frontend stack, visual hierarchy, interactions, and Swarm Rebuild motion on 100% mock data.",
      "done_when": "The creator clicks through the entire mock experience (dashboard, closet, item detail, intake, profile chat, Daily Brief Mode 1 & 2, slider/popup, Taste Note, Freeform Cat) and it feels like a product with taste.",
      "scope": "medium"
    },
    "0.2.0": {
      "title": "Spike 1: Narvis's Brain, End to End",
      "goal": "Wire real local vault storage, the dual-driver Brain Adapter, /prompts loader, OpenRouter photo cleanup, live Daily Brief garment-stack streaming, and Freeform Cat tools into the V0 shell.",
      "done_when": "The creator uploads real clothes, gets real outfits from Narvis they would actually wear, and can riff on and modify them through Freeform Cat.",
      "scope": "large"
    },
    "0.3.0": {
      "title": "Spike 2: Taste & Memory",
      "goal": "Implement instant -50/+50 rating logging, the non-agentic Got time to talk popup, 3-5 message diagnostic interviews, editable silent-gravity Taste Note, conversational profile onboarding, and This is wrong fixes.",
      "done_when": "Narvis's outfits noticeably improve from feedback and profile context without ever reciting irrelevant memories.",
      "scope": "medium"
    },
    "1.0.0": {
      "title": "V1: The Full Closet Experience (Spike 3)",
      "goal": "Complete V1 with the full agent harness, reality-preserving OpenRouter virtual try-on, profile reference photo, and 20-minute batch dump-and-approve onboarding with timestamp front/back pairing.",
      "done_when": "A full closet can be onboarded in about 20 minutes, every Daily Brief outfit can be swiped to see a truthful try-on on the creator, and Narvis can act across the whole app through the full agent harness.",
      "scope": "large"
    },
    "2.0.0": {
      "title": "V2: Deep Wardrobe & Mobile",
      "goal": "Deliver the deferred V2 backlog after V1 is proven in daily use: wardrobe gap analysis, conversational shopping advice, outfit repeat memory, multi-pose reference photos, and mobile.",
      "done_when": "Wardrobe intelligence and mobile front-of-closet use work cleanly without breaking local ownership, simplicity, or scope boundaries.",
      "scope": "large"
    }
  },
  "stories": {
    "1": "Naming, repo docs, and roadmap foundation are locked in cleanly.",
    "2": "Creator can click through the complete V0 mock-data sandbox and it feels like a product with taste.",
    "3": "Creator can upload real clothes, get real outfits from Narvis, and act on them via Freeform Cat.",
    "4": "Feedback, Taste Note, profile onboarding, and item corrections improve outfits through silent gravity.",
    "5": "Creator can onboard a full closet in ~20 minutes, preview every outfit via truthful try-on, and have Narvis act across the app through the full agent harness.",
    "6": "V2 extends the proven stylist with gap analysis, shopping advice, repeat memory, multi-pose try-on, and mobile."
  },
  "tasks": [
    {
      "id": "repo-foundation-docs",
      "stage": 1,
      "title": "Author CONSTITUTION.md, docs/SPEC.md, AGENTS.md, MAP.md, STATE.md, and preserve founding transcript",
      "label": "Foundation Docs",
      "area": "docs",
      "targetRelease": "0.1.0",
      "status": "done",
      "completed": "2026-12-04",
      "stories": [
        "1"
      ],
      "refs": [
        "CONSTITUTION.md",
        "docs/SPEC.md",
        "AGENTS.md",
        "MAP.md",
        "STATE.md"
      ],
      "notes": "Initial project foundation committed in 6f750aa."
    },
    {
      "id": "setup-visual-roadmap",
      "stage": 2,
      "title": "Initialize Roadmap-Gen visual highway map and populate phases from docs/SPEC.md",
      "label": "Visual Roadmap",
      "area": "ops",
      "targetRelease": "0.1.0",
      "status": "done",
      "completed": "2026-12-14",
      "stories": [
        "1"
      ],
      "refs": [
        "docs/roadmap/roadmap.js",
        "docs/roadmap/index.html",
        "docs/roadmap/tasks.html"
      ],
      "notes": "Initialized with minimal theme and 4 highways matching MAP.md layers."
    },
    {
      "id": "pick-real-name",
      "stage": 3,
      "title": "Choose the real product and butler names and rename placeholders across all docs in one pass",
      "label": "Real Naming",
      "area": "naming",
      "targetRelease": "0.1.0",
      "status": "next",
      "stories": [
        "1"
      ],
      "refs": [
        "STATE.md",
        "CONSTITUTION.md",
        "docs/SPEC.md"
      ],
      "notes": "N and Narvis are placeholders; creator is deciding replacements."
    },
    {
      "id": "choose-frontend-stack",
      "stage": 4,
      "title": "Select the frontend web stack, scaffold ui/ skeleton, and record the choice in STATE.md and MAP.md",
      "label": "Frontend Stack",
      "area": "ui",
      "targetRelease": "0.1.0",
      "status": "done",
      "stories": [
        "2"
      ],
      "refs": [
        "MAP.md",
        "STATE.md",
        "ui/package.json",
        "ui/vite.config.ts",
        "ui/src/styles/tokens.css",
        "ui/src/styles/base.css"
      ],
      "notes": "Scaffolded Vite + React 19 + TS + Tailwind v4 + Motion + Radix UI + Lucide in ui/; npm run build passes cleanly.",
      "completed": "2026-12-14"
    },
    {
      "id": "component-buffet-design-system",
      "stage": 5,
      "title": "Assemble 21st.dev component buffet, typography, gallery-clean palette, and believable mock closet dataset",
      "label": "Component Buffet",
      "area": "design",
      "targetRelease": "0.1.0",
      "status": "done",
      "stories": [
        "2"
      ],
      "refs": [
        "docs/SPEC.md",
        "CONSTITUTION.md",
        "ui/src/styles/tokens.css",
        "ui/src/fog",
        "ui/src/mock"
      ],
      "notes": "Creator approved V0 on 2026-12-15; polishing continues on a separate branch.",
      "completed": "2026-12-15"
    },
    {
      "id": "v0-dashboard-closet-item-detail",
      "stage": 6,
      "title": "Build V0 Dashboard bento, Closet grid with instant category filters, Taste Note panel, and Item Detail front/back flip",
      "label": "Dashboard & Closet",
      "area": "ui",
      "targetRelease": "0.1.0",
      "status": "done",
      "stories": [
        "2"
      ],
      "refs": [
        "docs/SPEC.md",
        "ui/src/screens/QuietRoom.tsx",
        "ui/src/components/ItemDetailSheet.tsx"
      ],
      "notes": "Creator approved V0 on 2026-12-15; polishing continues on a separate branch.",
      "completed": "2026-12-15"
    },
    {
      "id": "v0-intake-and-profile-chat",
      "stage": 7,
      "title": "Build V0 mock Intake dump-and-approve review grid and conversational Profile onboarding screen",
      "label": "Intake & Profile UI",
      "area": "ui",
      "targetRelease": "0.1.0",
      "status": "done",
      "stories": [
        "2"
      ],
      "refs": [
        "docs/SPEC.md",
        "ui/src/screens/IntakeScreen.tsx",
        "ui/src/screens/ProfileScreen.tsx"
      ],
      "notes": "Creator approved V0 on 2026-12-15; polishing continues on a separate branch.",
      "completed": "2026-12-15"
    },
    {
      "id": "v0-daily-brief-cards-feedback",
      "stage": 8,
      "title": "Build V0 Daily Brief Mode 1 directions, Mode 2 streaming swipeable stack/try-on cards, -50/+50 slider, instant popup, and Freeform Cat",
      "label": "Daily Brief & Cat",
      "area": "ui",
      "targetRelease": "0.1.0",
      "status": "done",
      "stories": [
        "2"
      ],
      "refs": [
        "docs/SPEC.md",
        "ui/src/screens/DailyBrief.tsx",
        "ui/src/components/OutfitCard.tsx",
        "ui/src/components/FreeformCat.tsx"
      ],
      "notes": "Creator approved V0 on 2026-12-15; polishing continues on a separate branch.",
      "completed": "2026-12-15"
    },
    {
      "id": "v0-swarm-rebuild-motion",
      "stage": 9,
      "title": "Build the Swarm Rebuild signature motion for Narvis's actions and verify full V0 mock flow with creator",
      "label": "Swarm Rebuild",
      "area": "motion",
      "targetRelease": "0.1.0",
      "status": "done",
      "stories": [
        "2"
      ],
      "refs": [
        "CONSTITUTION.md",
        "docs/SPEC.md",
        "ui/src/fog/FogVeil.tsx",
        "ui/src/fog/useFogSwap.ts"
      ],
      "notes": "Creator approved V0 on 2026-12-15; polishing continues on a separate branch.",
      "completed": "2026-12-15"
    },
    {
      "id": "v0-painting-and-contour-restyle",
      "targetRelease": "0.1.0",
      "title": "Restyle V0: a Fuji painting that greets the Daily Brief, then contour linework everywhere",
      "status": "done",
      "area": "ui",
      "stories": [],
      "notes": "Creator approved V0 on 2026-12-15; polishing continues on a separate branch.",
      "label": "Painting Restyle",
      "completed": "2026-12-15",
      "refs": [
        "ui/src/fog/Landscape.tsx",
        "ui/src/components/Contour.tsx",
        "DESIGN.md",
        "PRODUCT.md"
      ]
    },
    {
      "id": "v0-critique-look-fixes",
      "targetRelease": "0.1.0",
      "title": "Fix the look findings from the V0 design critique",
      "status": "done",
      "area": "ui",
      "stories": [],
      "notes": "Creator approved V0 on 2026-12-15; polishing continues on a separate branch.",
      "label": "Critique Look Pass",
      "completed": "2026-12-15",
      "refs": [
        "ui/src/styles/base.css",
        "ui/src/components/FreeformCat.tsx",
        "ui/src/screens/IntakeScreen.tsx",
        "DESIGN.md"
      ]
    },
    {
      "id": "vault-local-storage",
      "stage": 1,
      "title": "Implement plain local-file vault/ storage for items, images, profile, Taste Note, and ratings with git-ignored vault/data/",
      "label": "Local Vault",
      "area": "vault",
      "targetRelease": "0.2.0",
      "status": "done",
      "stories": [
        "3"
      ],
      "refs": [
        "MAP.md",
        ".gitignore",
        "docs/plans/spike1-narvis-brain.md",
        "vault/store.ts",
        "vault/store.test.ts"
      ],
      "notes": "Plain-file vault built and tested: drafts/approve, item folders, empty profile/taste note, briefs/chats, path validation.",
      "completed": "2026-12-15"
    },
    {
      "id": "brain-adapter-drivers",
      "stage": 2,
      "title": "Build permanent Brain Adapter interface with OpenRouter API driver and stateful local subscription proxy driver",
      "label": "Brain Adapter",
      "area": "brain",
      "targetRelease": "0.2.0",
      "status": "unverified",
      "stories": [
        "3"
      ],
      "refs": [
        "docs/SPEC.md",
        "MAP.md",
        "docs/plans/spike1-narvis-brain.md",
        "brain/agent.ts",
        "brain/opencode.ts",
        "brain/openrouter.ts",
        "brain/subscription.ts",
        "brain/acp.ts",
        "brain/claude.ts",
        "brain/bridge.ts",
        "scripts/n-mcp.mjs"
      ],
      "notes": "Brain Adapter drivers done and live-tested: OpenCode Go OpenAI-compatible (prose/tools/fixer), OpenRouter (full agent + image test path), and subscription harness drivers for Claude Code, Antigravity (agy ACP) and OpenCode (ACP), sharing N tools via a per-turn stdio MCP bridge. Creator verification pending.",
      "completed": "2026-12-15"
    },
    {
      "id": "spike1-local-server-bridge",
      "targetRelease": "0.2.0",
      "title": "Add a small local Node server and HTTP/SSE bridge so the UI talks only to vault and brain through one local door",
      "status": "unverified",
      "area": "ops",
      "stories": [
        3
      ],
      "notes": "Local Node server, API/SSE, media serving and one-command dev runner built; waiting on creator browser check.",
      "label": "Local Server Bridge",
      "refs": [
        "docs/plans/spike1-narvis-brain.md",
        "server/index.ts",
        "scripts/dev.mjs",
        "ui/vite.config.ts",
        ".env.example"
      ],
      "completed": "2026-12-15"
    },
    {
      "id": "prompts-loader-and-narvis-prompts",
      "stage": 3,
      "title": "Build /prompts Markdown loader and draft creator-approved Narvis voice, styling, and cleanup prompts",
      "label": "Prompt Loader",
      "area": "prompts",
      "targetRelease": "0.2.0",
      "status": "done",
      "stories": [
        "3"
      ],
      "refs": [
        "CONSTITUTION.md",
        "AGENTS.md",
        "docs/plans/spike1-narvis-brain.md",
        "prompts/narvis.md",
        "prompts/daily-brief-directions.md",
        "prompts/daily-brief-outfits.md",
        "prompts/freeform-cat.md",
        "prompts/item-description.md",
        "prompts/image-cleanup.md",
        "brain/prompts.ts"
      ],
      "notes": "Creator approved all six prompts; written to /prompts and loaded by brain/prompts.ts. Tests pass.",
      "completed": "2026-12-15"
    },
    {
      "id": "spike1-single-photo-intake",
      "stage": 4,
      "title": "Wire single-photo garment upload through OpenRouter background removal/cleanup and three-level descriptions into vault/",
      "label": "Single-Item Intake",
      "area": "intake",
      "targetRelease": "0.2.0",
      "status": "unverified",
      "stories": [
        "3"
      ],
      "refs": [
        "docs/SPEC.md",
        "docs/plans/spike1-narvis-brain.md",
        "ui/src/screens/IntakeScreen.tsx",
        "ui/src/components/PhotoDropzone.tsx",
        "server/index.ts",
        "brain/openrouter.ts"
      ],
      "notes": "Real upload -> OpenRouter cleanup + vision description -> review -> approve built and live-tested with a test image on OpenRouter; subscription driver pending; creator real clothes test pending.",
      "completed": "2026-12-15"
    },
    {
      "id": "spike1-live-daily-brief",
      "stage": 5,
      "title": "Connect Daily Brief Mode 1 directions and Mode 2 streaming garment-stack cards to Brain Adapter and real vault context",
      "label": "Live Daily Brief",
      "area": "brain",
      "targetRelease": "0.2.0",
      "status": "unverified",
      "stories": [
        "3"
      ],
      "refs": [
        "docs/SPEC.md",
        "docs/plans/spike1-narvis-brain.md",
        "ui/src/screens/DailyBrief.tsx",
        "ui/src/components/OutfitCard.tsx",
        "brain/openrouter.ts"
      ],
      "notes": "Mode 1 directions and Mode 2 streaming outfits wired to OpenRouter + vault; creator real clothes test pending.",
      "completed": "2026-12-15"
    },
    {
      "id": "spike1-freeform-cat-tools",
      "stage": 6,
      "title": "Expose closet and outfit mutation tools to Freeform Cat so chat can swap items, inspect pieces, and update outfits live",
      "label": "Freeform Cat Tools",
      "area": "tools",
      "targetRelease": "0.2.0",
      "status": "unverified",
      "stories": [
        "3"
      ],
      "refs": [
        "docs/SPEC.md",
        "CONSTITUTION.md",
        "docs/plans/spike1-narvis-brain.md",
        "ui/src/components/FreeformCat.tsx",
        "brain/tools.ts",
        "brain/openrouter.ts"
      ],
      "notes": "Streaming chat + four validated tools wired; unit tests pass and live chat stream tested on OpenRouter; swap live-update and creator check pending.",
      "completed": "2026-12-15"
    },
    {
      "id": "dev-mode-playground",
      "targetRelease": "0.2.0",
      "title": "Build Dev Mode drawer, seeded dev vault, and Model Playground for testing",
      "status": "unverified",
      "area": "ui",
      "stories": [],
      "notes": "Implemented Dev Mode side drawer, Dev Vault isolation/seed/reset, Replay brain driver, and Model Playground; npm test (17/17) and ui:build pass; awaiting creator browser check.",
      "label": "Dev Mode & Playground",
      "completed": "2026-12-15",
      "refs": [
        "vault/store.ts",
        "brain/replay.ts",
        "server/dev.ts",
        "server/index.ts",
        "ui/src/components/SettingsModal.tsx",
        "ui/src/components/DevDrawer.tsx",
        "ui/src/App.tsx"
      ]
    },
    {
      "id": "split-one-intake-photo-into-separate-garment-drafts-when-several-pieces-are-laid-out-together",
      "targetRelease": "0.2.0",
      "title": "Split one Intake photo into separate garment drafts when several pieces are laid out together",
      "status": "unverified",
      "area": "intake",
      "stories": [],
      "notes": "Implemented multi-piece photo detection, padded crops, and per-garment describe/cleanup drafts; 23 tests pass, UI build and lint clean. Pending creator browser check with real spaced flat-lay photos.",
      "label": "Multi-Garment Photo",
      "completed": "2026-12-15",
      "refs": [
        "prompts/item-detect.md",
        "brain/describe.ts",
        "brain/types.ts",
        "brain/opencode.ts",
        "brain/openrouter.ts",
        "brain/subscription.ts",
        "brain/prompts.ts",
        "server/index.ts",
        "server/crops.ts",
        "vault/store.ts",
        "ui/src/screens/IntakeScreen.tsx",
        "ui/src/components/PhotoDropzone.tsx"
      ]
    },
    {
      "id": "dev-inspector-browser-bg",
      "targetRelease": "0.2.0",
      "title": "Upgrade Dev Mode with full model inspector, prompt overrides, and in-browser transparent background removal",
      "status": "unverified",
      "area": "ui",
      "stories": [],
      "notes": "Added full model Inspector, session-only prompt overrides, tool schemas viewer, and optional in-browser transparent background removal.",
      "label": "Dev Inspector & Browser BG Removal",
      "completed": "2026-12-17",
      "refs": [
        "vault/store.ts",
        "server/dev.ts",
        "server/index.ts",
        "ui/src/lib/bgRemove.ts",
        "ui/src/screens/IntakeScreen.tsx",
        "ui/src/components/ItemDetailSheet.tsx",
        "ui/src/components/DevDrawer.tsx"
      ]
    },
    {
      "id": "ui-overhaul-cloth",
      "targetRelease": "0.2.0",
      "title": "Overhaul the whole web UI around a live cloth woven from the closet's own colours",
      "status": "dropped",
      "area": "ui",
      "stories": [],
      "notes": "Built and checked with replay data at four screen sizes, reduced motion and no WebGL2. Creator still to judge the look, ideally with real garment photos.\nDropped: Creator rejected the grey-and-tartan look; the Fuji Morning look was restored and is being improved instead.",
      "label": "Cloth UI Overhaul",
      "completed": "2026-12-23",
      "refs": [
        "DESIGN.md",
        "ui/src/cloth/engine.ts",
        "ui/src/styles/tokens.css"
      ]
    },
    {
      "id": "finish-fuji-look",
      "targetRelease": "0.2.0",
      "title": "Finish the Fuji Morning look: painting on every screen, clothes on a paper hill, larger type and garments",
      "status": "done",
      "area": "ui",
      "stories": [],
      "notes": "Creator said to keep it (2026-12-24), lukewarm: felt little had changed from the earlier Fuji look. Not yet seen with real garment photos.",
      "label": "Fuji Look Finished",
      "completed": "2026-12-24",
      "refs": [
        "DESIGN.md",
        "ui/src/fog/Landscape.tsx",
        "ui/src/components/Paper.tsx",
        "ui/src/screens/QuietRoom.tsx"
      ]
    },
    {
      "id": "brief-ridges-layout",
      "targetRelease": "0.2.0",
      "title": "Rework the Daily Brief layout: directions as mountain ridges, one outfit to a window",
      "status": "done",
      "area": "ui",
      "stories": [],
      "notes": "Creator approved the new layout and the split outfit name (2026-12-24).",
      "label": "Ridge Directions",
      "completed": "2026-12-24",
      "refs": [
        "ui/src/screens/DailyBrief.tsx",
        "ui/src/components/DirectionRidges.tsx",
        "ui/src/components/OutfitCard.tsx"
      ]
    },
    {
      "id": "quiet-room-layout",
      "targetRelease": "0.2.0",
      "title": "Rework the Quiet Room layout to match the approved Daily Brief",
      "status": "done",
      "area": "ui",
      "stories": [],
      "notes": "Creator approved after the giant sun was removed (2026-12-24).",
      "label": "Quiet Room Layout",
      "completed": "2026-12-24",
      "refs": [
        "ui/src/screens/QuietRoom.tsx",
        "ui/src/components/Terrace.tsx",
        "ui/src/components/TasteNotePanel.tsx"
      ]
    },
    {
      "id": "intake-layout",
      "targetRelease": "0.2.0",
      "title": "Rework the Intake layout to match the approved Daily Brief and Quiet Room",
      "status": "done",
      "area": "ui",
      "stories": [],
      "notes": "Creator approved (2026-12-24).",
      "label": "Intake Layout",
      "completed": "2026-12-24",
      "refs": [
        "ui/src/screens/IntakeScreen.tsx",
        "ui/src/components/PhotoDropzone.tsx"
      ]
    },
    {
      "id": "replay-detect-items",
      "targetRelease": "0.2.0",
      "title": "Give the Replay test driver garment detection so photo uploads work in test mode",
      "status": "todo",
      "area": "brain",
      "stories": [],
      "notes": "brain/replay.ts has no detectItems, so Intake uploads fail with 'b.detectItems is not a function' in Replay mode only. The three real drivers have it.",
      "label": "Replay Detection"
    },
    {
      "id": "profile-layout",
      "targetRelease": "0.2.0",
      "title": "Rework the Profile layout to match the other approved screens",
      "status": "done",
      "area": "ui",
      "stories": [],
      "notes": "Approved by the creator on 2026-12-24.",
      "label": "Profile Layout",
      "completed": "2026-12-24",
      "refs": [
        "ui/src/screens/ProfileScreen.tsx",
        "ui/src/components/Rings.tsx"
      ]
    },
    {
      "id": "spike2-slider-popup-interview",
      "stage": 1,
      "title": "Wire instant -50/+50 rating persistence and non-agentic Got time to talk popup into 3-5 message diagnostic interviews",
      "label": "Feedback Loop",
      "area": "memory",
      "targetRelease": "0.3.0",
      "status": "todo",
      "stories": [
        "4"
      ],
      "refs": [
        "docs/SPEC.md",
        "CONSTITUTION.md"
      ],
      "notes": "Selecting No logs silently and never calls a model."
    },
    {
      "id": "spike2-taste-note-silent-gravity",
      "stage": 2,
      "title": "Wire editable plain-English Taste Note compression and inject it as silent gravity into Daily Brief generation",
      "label": "Taste Note Gravity",
      "area": "memory",
      "targetRelease": "0.3.0",
      "status": "todo",
      "stories": [
        "4"
      ],
      "refs": [
        "CONSTITUTION.md",
        "docs/SPEC.md"
      ],
      "notes": "Principles, not a diary; user can read, edit, and delete any line directly."
    },
    {
      "id": "spike2-profile-onboarding-chat",
      "stage": 3,
      "title": "Wire live conversational Profile onboarding with Narvis to capture build, lifestyle, contexts, and anti-goals",
      "label": "Profile Onboarding",
      "area": "brain",
      "targetRelease": "0.3.0",
      "status": "todo",
      "stories": [
        "4"
      ],
      "refs": [
        "docs/SPEC.md"
      ],
      "notes": "Always open to revision through conversation at any time."
    },
    {
      "id": "spike2-this-is-wrong-flow",
      "stage": 4,
      "title": "Wire This is wrong item-fix conversation where Narvis either corrects vault metadata or pushes back with reasons",
      "label": "Item Dispute Flow",
      "area": "tools",
      "targetRelease": "0.3.0",
      "status": "todo",
      "stories": [
        "4"
      ],
      "refs": [
        "docs/SPEC.md"
      ],
      "notes": "Arguing with your butler about charcoal vs dark navy is a feature."
    },
    {
      "id": "spike3-reference-photo-profile",
      "stage": 1,
      "title": "Add full-body reference photo storage and management to the local Profile vault",
      "label": "Reference Photo",
      "area": "vault",
      "targetRelease": "1.0.0",
      "status": "todo",
      "stories": [
        "5"
      ],
      "refs": [
        "docs/SPEC.md"
      ],
      "notes": "Strictly git-ignored inside vault/data/; optional extra shots supported."
    },
    {
      "id": "spike3-virtual-tryon-pipeline",
      "stage": 2,
      "title": "Wire background OpenRouter reality-preserving virtual try-on into the swipeable Daily Brief outfit card",
      "label": "Virtual Try-On",
      "area": "brain",
      "targetRelease": "1.0.0",
      "status": "todo",
      "stories": [
        "5"
      ],
      "refs": [
        "docs/SPEC.md",
        "CONSTITUTION.md"
      ],
      "notes": "Preserves real cut/fit/imperfections; Narvis never grades his own generated image."
    },
    {
      "id": "spike3-batch-dump-approve-intake",
      "stage": 3,
      "title": "Implement batch dump-and-approve onboarding with timestamp-based front/back pairing and bulk OpenRouter cleanup",
      "label": "Batch Dump Intake",
      "area": "intake",
      "targetRelease": "1.0.0",
      "status": "todo",
      "stories": [
        "5"
      ],
      "refs": [
        "docs/SPEC.md"
      ],
      "notes": "Target: onboard a full real closet in ~20 minutes with zero manual tagging."
    },
    {
      "id": "spike3-full-agent-harness",
      "targetRelease": "1.0.0",
      "title": "Complete Narvis's full agent harness with tools across the Closet, outfits, Taste Note, Profile, item fixes, and try-on",
      "status": "todo",
      "area": "tools",
      "stories": [
        5
      ],
      "notes": "Every action Narvis can take in N is exposed as a tool behind the Brain Adapter; both drivers support it.",
      "label": "Agent Harness",
      "stage": 4
    },
    {
      "id": "v2-wardrobe-gap-and-shopping",
      "stage": 1,
      "title": "Add wardrobe gap analysis and conversational shopping advice grounded in the real closet vault",
      "label": "Gap & Shopping",
      "area": "brain",
      "targetRelease": "2.0.0",
      "status": "todo",
      "stories": [
        "6"
      ],
      "refs": [
        "docs/SPEC.md"
      ],
      "notes": "Deferred V2 backlog; no e-commerce, affiliate links, or rep sourcing."
    },
    {
      "id": "v2-repeat-memory-and-multipose",
      "stage": 2,
      "title": "Add outfit repeat memory and multi-pose reference photo support for virtual try-on",
      "label": "Repeats & Multi-Pose",
      "area": "memory",
      "targetRelease": "2.0.0",
      "status": "todo",
      "stories": [
        "6"
      ],
      "refs": [
        "docs/SPEC.md"
      ],
      "notes": "Deferred V2 backlog; prevents suggesting the same hoodie four days straight."
    },
    {
      "id": "v2-mobile-companion",
      "stage": 3,
      "title": "Adapt the Daily Brief, quick-snap intake, and feedback loop for mobile front-of-closet use",
      "label": "Mobile Experience",
      "area": "ui",
      "targetRelease": "2.0.0",
      "status": "todo",
      "stories": [
        "6"
      ],
      "refs": [
        "docs/SPEC.md"
      ],
      "notes": "Deferred V2 backlog; only start after laptop V1 is proven."
    }
  ],
  "decisions": [
    {
      "date": "2026-12-04",
      "text": "Aesthetics first (V0 on 100% mock data) replaces ugly-first because a taste product without taste loses credibility immediately."
    },
    {
      "date": "2026-12-04",
      "text": "Permanent Brain Adapter with two drivers (local consumer subscription proxy + OpenRouter API test mode); all paid image calls route through OpenRouter."
    },
    {
      "date": "2026-12-04",
      "text": "Plain local files (JSON, Markdown, image folders) with git-ignored vault/data/; no database, vector DB, RAG, or ML recommendation pipelines."
    },
    {
      "date": "2026-12-04",
      "text": "Virtual try-on moved into V1 (Spike 3) because the user already owns the clothes; Narvis never grades his own generated image."
    },
    {
      "date": "2026-12-04",
      "text": "Protected /prompts directory: prompts are human-owned Markdown files and agents never edit them without explicit creator approval."
    },
    {
      "date": "2026-12-14",
      "text": "Initialized visual highway roadmap via roadmap-gen with minimal theme and 4 highways matching MAP.md layers."
    }
  ],
  "risks": [
    {
      "status": "open",
      "text": "Placeholder naming (N / Narvis) still undecided; avoid spreading placeholders into code identifiers before rename pass."
    },
    {
      "status": "open",
      "text": "Consumer AI subscription proxy interfaces can shift; mitigated by keeping the Brain Adapter seam and OpenRouter API driver permanent."
    },
    {
      "status": "open",
      "text": "Virtual try-on models naturally over-retouch garments; prompts must enforce real drape and imperfections so mirrors match previews."
    },
    {
      "status": "open",
      "text": "Scope creep toward super-app features (e-commerce, laundry tracking, social); strictly enforce one phase at a time."
    }
  ],
  "log": [
    {
      "date": "2026-12-24",
      "text": "Recorded approval of the Profile layout, merged the four-screen relayout into main, and set up the private GitHub repo."
    },
    {
      "date": "2026-12-24",
      "text": "Completed profile-layout toward 0.2.0; no release was created."
    },
    {
      "date": "2026-12-24",
      "text": "Relaid out all four screens around the Fuji landscape (Daily Brief ridges, Quiet Room, Intake rows, Profile rows), and committed the in-browser background cleaning and garment inspector work alongside it."
    },
    {
      "date": "2026-12-24",
      "text": "Marked profile-layout implementation complete; verification is pending."
    },
    {
      "date": "2026-12-24",
      "text": "Started profile-layout toward 0.2.0."
    },
    {
      "date": "2026-12-24",
      "text": "Added task profile-layout toward 0.2.0: Rework the Profile layout to match the other approved screens"
    },
    {
      "date": "2026-12-24",
      "text": "Completed intake-layout toward 0.2.0; no release was created."
    },
    {
      "date": "2026-12-24",
      "text": "Added task replay-detect-items toward 0.2.0: Give the Replay test driver garment detection so photo uploads work in test mode"
    },
    {
      "date": "2026-12-24",
      "text": "Marked intake-layout implementation complete; verification is pending."
    },
    {
      "date": "2026-12-24",
      "text": "Daily Brief: removed the suns behind chosen ridges and outfits at the creator's request."
    },
    {
      "date": "2026-12-24",
      "text": "Started intake-layout toward 0.2.0."
    },
    {
      "date": "2026-12-24",
      "text": "Added task intake-layout toward 0.2.0: Rework the Intake layout to match the approved Daily Brief and Quiet Room"
    },
    {
      "date": "2026-12-24",
      "text": "Completed quiet-room-layout toward 0.2.0; no release was created."
    },
    {
      "date": "2026-12-24",
      "text": "Quiet Room: removed the giant sun the creator rejected; today's outfit now stands on the hill with its name split either side."
    },
    {
      "date": "2026-12-24",
      "text": "Marked quiet-room-layout implementation complete; verification is pending."
    },
    {
      "date": "2026-12-24",
      "text": "Started quiet-room-layout toward 0.2.0."
    },
    {
      "date": "2026-12-24",
      "text": "Added task quiet-room-layout toward 0.2.0: Rework the Quiet Room layout to match the approved Daily Brief"
    },
    {
      "date": "2026-12-24",
      "text": "Completed brief-ridges-layout toward 0.2.0; no release was created."
    },
    {
      "date": "2026-12-24",
      "text": "Marked brief-ridges-layout implementation complete; verification is pending."
    },
    {
      "date": "2026-12-24",
      "text": "Added task brief-ridges-layout toward 0.2.0: Rework the Daily Brief layout: directions as mountain ridges, one outfit to a window"
    },
    {
      "date": "2026-12-24",
      "text": "Completed finish-fuji-look toward 0.2.0; no release was created."
    },
    {
      "date": "2026-12-24",
      "text": "Marked finish-fuji-look implementation complete; verification is pending."
    },
    {
      "date": "2026-12-24",
      "text": "Added task finish-fuji-look toward 0.2.0: Finish the Fuji Morning look: painting on every screen, clothes on a paper hill, larger type and garments"
    },
    {
      "date": "2026-12-23",
      "text": "Dropped ui-overhaul-cloth: Creator rejected the grey-and-tartan look; the Fuji Morning look was restored and is being improved instead."
    },
    {
      "date": "2026-12-23",
      "text": "Replaced the Fuji Morning look with a neutral shell and a live cloth woven from garment colours; behaviour, server, brain and prompts unchanged."
    },
    {
      "date": "2026-12-23",
      "text": "Marked ui-overhaul-cloth implementation complete; verification is pending."
    },
    {
      "date": "2026-12-23",
      "text": "Added task ui-overhaul-cloth toward 0.2.0: Overhaul the whole web UI around a live cloth woven from the closet's own colours"
    },
    {
      "date": "2026-12-17",
      "text": "Marked dev-inspector-browser-bg implementation complete; verification is pending."
    },
    {
      "date": "2026-12-17",
      "text": "Added task dev-inspector-browser-bg toward 0.2.0: Upgrade Dev Mode with full model inspector, prompt overrides, and in-browser transparent background removal"
    },
    {
      "date": "2026-12-15",
      "text": "Add multi-garment Intake photo splitting: detect spaced pieces, crop and describe each as its own draft, with UI split labels and tests."
    },
    {
      "date": "2026-12-15",
      "text": "Marked split-one-intake-photo-into-separate-garment-drafts-when-several-pieces-are-laid-out-together implementation complete; verification is pending."
    },
    {
      "date": "2026-12-15",
      "text": "Started split-one-intake-photo-into-separate-garment-drafts-when-several-pieces-are-laid-out-together toward 0.2.0."
    },
    {
      "date": "2026-12-15",
      "text": "Added task split-one-intake-photo-into-separate-garment-drafts-when-several-pieces-are-laid-out-together toward 0.2.0: Split one Intake photo into separate garment drafts when several pieces are laid out together"
    },
    {
      "date": "2026-12-15",
      "text": "Marked dev-mode-playground implementation complete; verification is pending."
    },
    {
      "date": "2026-12-15",
      "text": "Started dev-mode-playground toward 0.2.0."
    },
    {
      "date": "2026-12-15",
      "text": "Added task dev-mode-playground toward 0.2.0: Build Dev Mode drawer, seeded dev vault, and Model Playground for testing"
    },
    {
      "date": "2026-12-15",
      "text": "Add in-session technical details to Daily Brief chat (driver/model badge, timing, token usage, raw tool names, expandable args/results, thinking stream, and error details drawer)."
    },
    {
      "date": "2026-12-15",
      "text": "Switch item description to Muse (OpenCode Go) and image cleanup to meta/muse-image on OpenRouter; shared describe module + 2 new tests."
    },
    {
      "date": "2026-12-15",
      "text": "Finished Spike 1 pass: subscription harness drivers for Claude Code/Antigravity/OpenCode (live-tested), original-photo-first Intake refusal (no cleanup on non-garments), queued direction clicks, extra tests (15), docs/README/notices updated, real vault cleared of bogus test data and server restarted."
    },
    {
      "date": "2026-12-15",
      "text": "Marked brain-adapter-drivers implementation complete; verification is pending."
    },
    {
      "date": "2026-12-15",
      "text": "Rebuilt the Spike 1 slice as an agentic Daily Brief thread on OpenCode Go (Muse Spark): mountain start screen, streamed prose, inline clickable directions, streaming 2D-mannequin outfit cards with visual 1-100 slider, warm/chatty voice. Added conversational 'This is wrong' fixer, non-garment intake refusal, and Remove from Closet; updated prompts, specs, map and notices."
    },
    {
      "date": "2026-12-15",
      "text": "Implemented Spike 1 OpenRouter vertical slice: approved prompts in /prompts, vault, brain adapter/tools, local server, real intake/daily brief/chat UI, 21st-inspired N-themed dropzone. Subscription driver next."
    },
    {
      "date": "2026-12-15",
      "text": "Marked spike1-freeform-cat-tools implementation complete; verification is pending."
    },
    {
      "date": "2026-12-15",
      "text": "Marked spike1-live-daily-brief implementation complete; verification is pending."
    },
    {
      "date": "2026-12-15",
      "text": "Marked spike1-single-photo-intake implementation complete; verification is pending."
    },
    {
      "date": "2026-12-15",
      "text": "Started brain-adapter-drivers toward 0.2.0."
    },
    {
      "date": "2026-12-15",
      "text": "Marked spike1-local-server-bridge implementation complete; verification is pending."
    },
    {
      "date": "2026-12-15",
      "text": "Completed prompts-loader-and-narvis-prompts toward 0.2.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Completed vault-local-storage toward 0.2.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Drafted six Spike 1 prompts for creator approval; nothing written to /prompts yet."
    },
    {
      "date": "2026-12-15",
      "text": "Wrote Spike 1 plan; added local server bridge task and refined all 0.2.0 task notes."
    },
    {
      "date": "2026-12-15",
      "text": "Added task spike1-local-server-bridge toward 0.2.0: Add a small local Node server and HTTP/SSE bridge so the UI talks only to vault and brain through one local door"
    },
    {
      "date": "2026-12-15",
      "text": "Added full agent harness to the V1 plan: updated V1 goal, done criteria, story 5, essay, and added spike3-full-agent-harness task."
    },
    {
      "date": "2026-12-15",
      "text": "Added task spike3-full-agent-harness toward 1.0.0: Complete Narvis's full agent harness with tools across the Closet, outfits, Taste Note, Profile, item fixes, and try-on"
    },
    {
      "date": "2026-12-15",
      "text": "Creator approved V0; marked all seven V0 implementation tasks done. Polishing continues on a separate branch."
    },
    {
      "date": "2026-12-15",
      "text": "Completed v0-critique-look-fixes toward 0.1.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Completed v0-painting-and-contour-restyle toward 0.1.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Completed v0-swarm-rebuild-motion toward 0.1.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Completed v0-daily-brief-cards-feedback toward 0.1.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Completed v0-intake-and-profile-chat toward 0.1.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Completed v0-dashboard-closet-item-detail toward 0.1.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Completed component-buffet-design-system toward 0.1.0; no release was created."
    },
    {
      "date": "2026-12-15",
      "text": "Added colour to the settled screens: dawn-to-dusk page ground, slate-ink actions and current-nav state, warm column fade, signed rating score colour."
    },
    {
      "date": "2026-12-14",
      "text": "Committed the V0 critique look fixes: backdrop fades under text columns (creator kept the hidden peak), real wear button, Intake shelf and chat dock restyle, matching inputs, contrast and focus fixes."
    },
    {
      "date": "2026-12-14",
      "text": "Fixed the look findings from the V0 critique: faded backdrop under text columns, real wear button, Intake shelf, quieter chat dock, one text input."
    },
    {
      "date": "2026-12-14",
      "text": "Marked v0-critique-look-fixes implementation complete; verification is pending."
    },
    {
      "date": "2026-12-14",
      "text": "Added task v0-critique-look-fixes toward 0.1.0: Fix the look findings from the V0 design critique"
    },
    {
      "date": "2026-12-14",
      "text": "Aligned the faint backdrop with the Daily Brief painting and raised the mountain."
    },
    {
      "date": "2026-12-14",
      "text": "Made the drawn landscape a faint full-window backdrop instead of placed copies."
    },
    {
      "date": "2026-12-14",
      "text": "Redrew the small landscape as ink and wash to match the Daily Brief painting."
    },
    {
      "date": "2026-12-14",
      "text": "Restyled V0 around one Fuji painting that settles into contour linework; added PRODUCT.md and DESIGN.md."
    },
    {
      "date": "2026-12-14",
      "text": "Marked v0-painting-and-contour-restyle implementation complete; verification is pending."
    },
    {
      "date": "2026-12-14",
      "text": "Started v0-painting-and-contour-restyle toward 0.1.0."
    },
    {
      "date": "2026-12-14",
      "text": "Added task v0-painting-and-contour-restyle toward 0.1.0: Restyle V0: a Fuji painting that greets the Daily Brief, then contour linework everywhere"
    },
    {
      "date": "2026-12-14",
      "text": "V0 mock sandbox built and polished after a visual pass; all five build tasks await the creator's click-through."
    },
    {
      "date": "2026-12-14",
      "text": "Marked v0-swarm-rebuild-motion implementation complete; verification is pending."
    },
    {
      "date": "2026-12-14",
      "text": "Started v0-swarm-rebuild-motion toward 0.1.0."
    },
    {
      "date": "2026-12-14",
      "text": "Marked v0-daily-brief-cards-feedback implementation complete; verification is pending."
    },
    {
      "date": "2026-12-14",
      "text": "Started v0-daily-brief-cards-feedback toward 0.1.0."
    },
    {
      "date": "2026-12-14",
      "text": "Marked v0-intake-and-profile-chat implementation complete; verification is pending."
    },
    {
      "date": "2026-12-14",
      "text": "Started v0-intake-and-profile-chat toward 0.1.0."
    },
    {
      "date": "2026-12-14",
      "text": "Marked v0-dashboard-closet-item-detail implementation complete; verification is pending."
    },
    {
      "date": "2026-12-14",
      "text": "Started v0-dashboard-closet-item-detail toward 0.1.0."
    },
    {
      "date": "2026-12-14",
      "text": "Marked component-buffet-design-system implementation complete; verification is pending."
    },
    {
      "date": "2026-12-14",
      "text": "Built the first pass of the V0 sandbox in ui/: design tokens, pixel fog, drawn mock closet, and all five screens. Visual check pending."
    },
    {
      "date": "2026-12-14",
      "text": "Started component-buffet-design-system toward 0.1.0."
    },
    {
      "date": "2026-12-14",
      "text": "Scouted motion and shadcn MCPs, ignored generated roadmap briefs, and committed roadmap system, V0 plan, and ui/ scaffold."
    },
    {
      "date": "2026-12-14",
      "text": "Completed choose-frontend-stack toward 0.1.0; no release was created."
    },
    {
      "date": "2026-12-14",
      "text": "Started choose-frontend-stack toward 0.1.0."
    },
    {
      "date": "2026-12-14",
      "text": "Wrote detailed V0 implementation plan at docs/plans/v0-aesthetic-sandbox.md and synced docs/SPEC.md, MAP.md, and STATE.md for MCP design-element scouting."
    },
    {
      "date": "2026-12-14",
      "text": "Locked V0 design direction (Fuji morning contour bands, Pixel Fog physics, editorial serif voice, Quiet Room bento, Hairline Gallery Grid, semi-traditional Freeform Cat) in STATE.md."
    },
    {
      "date": "2026-12-14",
      "text": "Added AGY/Gemini-only 2.5-minute cache-warm timer rule (30-minute cap) to README.md."
    },
    {
      "date": "2026-12-14",
      "text": "Added the 3-way Theme Discovery System to docs/SPEC.md under V0 (Way 1 Anchor Component chosen for V0)."
    },
    {
      "date": "2026-12-14",
      "text": "Initialized Roadmap-Gen visual highway map and populated V0, Spike 1, Spike 2, V1 (Spike 3), and V2 milestones from docs/SPEC.md and CONSTITUTION.md."
    },
    {
      "date": "2026-12-04",
      "text": "Committed project foundation docs (CONSTITUTION.md, docs/SPEC.md, AGENTS.md, MAP.md, STATE.md, README.md, and docs/origin/)."
    }
  ]
};
