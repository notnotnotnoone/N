# prompts/

**Protected folder.** Every model-facing prompt in N lives here as Markdown: Narvis's voice, the Daily Brief thread, the item fixer, description writing, garment detection and image cleanup.

- Agents do **not** create, edit, pad, restyle or "optimize" files here without the creator's explicit approval. Propose changes instead.
- Code loads these files; no prompt text is ever hardcoded in source.
- How to write them: CONSTITUTION.md, Article IV (no personas, no step-by-step scripts; goal + real context + hard constraints + what failure looks like).

## Approved for Spike 1 — agentic brief pass (2026-12-16)

- `narvis.md` — voice (warm, chatty, playful; honest)
- `daily-brief-thread.md` — the one-thread Daily Brief agent
- `item-fix.md` — "This is wrong" side chat
- `item-description.md` — intake catalogue notes (including refusing non-garments)
- `image-cleanup.md` — studio cleanup prompt

Retired in this pass: `daily-brief-directions.md`, `daily-brief-outfits.md`, `freeform-cat.md` (replaced by the single agentic thread prompt).

## Added for multi-garment Intake (2026-12-16, creator review welcome)

- `item-detect.md` — finds each separate spaced-out garment in one photo and returns bounding boxes, or refuses a non-garment photo.
