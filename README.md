# N _(placeholder name)_

A personal AI stylist that dresses you from the clothes you actually own. Its resident stylist, Narvis (also a placeholder), is warm, chatty, playful and honest — never sycophantic. It runs on the AI subscription you already pay for, with all personal data in plain local files on your machine.

Private, personal and early: this is the Spike 1 slice (real vault, real Intake, real agentic Daily Brief, real item fixer). See [STATE.md](STATE.md) for exactly what works today and what is next.

## Start here
1. [CONSTITUTION.md](CONSTITUTION.md): the ideology behind everything.
2. [docs/SPEC.md](docs/SPEC.md): what N actually does.
3. [STATE.md](STATE.md): where things stand right now.
4. [AGENTS.md](AGENTS.md): rules for anyone (or any agent) working in the repo.
5. [MAP.md](MAP.md): what lives where.

## Run it
Requirements: Node 22+ (the server uses TypeScript type stripping; no runtime dependencies) and the UI's existing `node_modules` (`npm --prefix ui install` once if missing).

1. Copy `.env.example` to `.env` and fill in the keys:
   - `OPENROUTER_API_KEY` for intake vision description + image cleanup.
   - `OPENCODE_API_KEY` (your OpenCode Go key) for prose, tools and the item fixer on the default driver.
2. Start everything:
   ```bash
   npm run dev
   ```
   That runs the local server on `http://127.0.0.1:8787` plus the Vite UI. For the single-port local app (server serving the built UI), run `npm --prefix ui run build` then `npm run server` and open `http://127.0.0.1:8787`.
3. Tests: `npm test` · UI lint: `npm --prefix ui run lint` · UI build: `npm --prefix ui run build`.

### Drivers (`BRAIN_DRIVER` in `.env`)
- **`opencode` (default):** chat prose, tools and the item fixer use your OpenCode Go key through its OpenAI-compatible endpoint (`OPENCODE_MODEL`, default `muse-spark-1.3-contributor`). Images stay on OpenRouter.
- **`openrouter`:** the whole agent contract runs on OpenRouter's chat model (`OPENROUTER_TEXT_MODEL`), with image work on OpenRouter too. Kept forever as the test path.
- **`subscription`:** drives a harness on the account you are already signed into — set `HARNESS=claude`, `antigravity` or `opencode`. Each turn is a fresh isolated harness session with N's tools shared through a per-turn stdio MCP bridge (`scripts/n-mcp.mjs`). Images always stay on OpenRouter. Optional overrides: `CLAUDE_MODEL`, `OPENCODE_ACP_MODEL`, `CLAUDE_CLI`, `AGY_CLI`, `OPENCODE_CLI`.

Personal data lives in `vault/data/` and is git-ignored; `.env` is git-ignored too.

## Agent Note (AGY / Gemini Models Only)
- **Cache-warm timer:** For **AGY / Gemini models only**, maintain a 2.5-minute (150s) refreshing timer while waiting on the user to keep the prompt cache warm. Only stop automatically once **30 minutes** have elapsed (12 refreshes) without a user message, or if the user explicitly stops it. Ignore this rule on non-AGY/non-Gemini models.
