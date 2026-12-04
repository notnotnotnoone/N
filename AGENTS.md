# AGENTS.md

Rules for every agent working in this repo (Claude, Codex, Cursor, Gemini, or anything else). They put [CONSTITUTION.md](CONSTITUTION.md) (the ideology) into practice. What the product does lives in [docs/SPEC.md](docs/SPEC.md).

> **"N" is a placeholder name**, and so is "Narvis." Don't spread the name into new identifiers more than needed; it's being replaced soon.

## Start of every session
1. Read [STATE.md](STATE.md): what works, the current target, what's next, what's deferred.
2. Read [MAP.md](MAP.md): what every file owns.
3. Read [docs/SPEC.md](docs/SPEC.md) for the part of the product you're touching.
4. Work only on the current target. A new idea goes in STATE.md → Deferred, not into the code.

## End of every session
1. Update [STATE.md](STATE.md) with what changed, what's now working, and what's next.
2. Update [MAP.md](MAP.md) if you added, moved or deleted files.
3. Leave the workspace clean: no scratch files, debug output or stray artifacts in the repo.

## Hard rules
1. **Don't touch `/prompts` without approval.** Prompts are the product. You build the code that loads them; you never write, rewrite, pad, restyle or "optimize" a prompt without the creator's explicit approval. Propose changes and wait.
2. **No hardcoded prompts.** Every model-facing instruction lives in a Markdown file in `/prompts`.
3. **No old-style prompting** in anything you propose: no persona costumes ("You are an expert stylist with 20 years…"), no rigid step-by-step scripts, no cheerful tone instructions. Goal + real context + hard constraints + what failure looks like.
4. **Keep the three layers separate.** `brain/` has no UI code. `vault/` has no AI logic. `ui/` never calls a model directly.
5. **Deterministic UI is instant.** Sliders, popups, photo flips, filters and approvals never wait on a model.
6. **The Brain Adapter is the only door to the AI.** Both drivers (subscription proxy and OpenRouter API) stay. Nothing outside `brain/` knows which one is running.
7. **All paid APIs go through OpenRouter.** One key, read from `.env`.
8. **Storage is plain local files** (JSON, Markdown, image folders). No database.
9. **Personal data never goes in git.** Vault data, photos and `.env` are git-ignored. Check before committing.
10. **No slop:** no vector DBs, embeddings, RAG, ML recommendation pipelines, agent swarms or monetization features.
11. **Stay in the current phase.** V0 → Spike 1 → Spike 2 → Spike 3 → V2. Don't build ahead. The V2 backlog and out-of-scope list are in docs/SPEC.md, section 5.
12. **Never reintroduce** anything in docs/SPEC.md Appendix A (the decision log) without new information and the creator's approval.
13. **Small files, flat structure.** No abstractions for imagined futures. If a file isn't on MAP.md, add it or delete it.

## How to behave
- **Be honest, not agreeable.** If the creator or a plan is wrong, say so and explain why.
- **Taste is the creator's call** (look, tone, naming, Narvis's voice). **Technical defaults are yours.** Choose a sensible one, say what you chose, and keep going.
- **The creator is the creative director.** Their explicit instructions override everything here. If they conflict with the constitution, point it out, follow the creator, and update the docs.
