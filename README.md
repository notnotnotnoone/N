# N _(placeholder name)_

A personal AI stylist that dresses you from the clothes you actually own. Its resident butler, Narvis (also a placeholder), is dry, deadpan and never flatters you. It runs on the AI subscription you already pay for.

Private, personal and early: no code yet.

## Start here
1. [CONSTITUTION.md](CONSTITUTION.md): the ideology behind everything.
2. [docs/SPEC.md](docs/SPEC.md): what N actually does.
3. [STATE.md](STATE.md): where things stand right now.
4. [AGENTS.md](AGENTS.md): rules for anyone (or any agent) working in the repo.
5. [MAP.md](MAP.md): what lives where.

## Agent Note (AGY / Gemini Models Only)
- **Cache-warm timer:** For **AGY / Gemini models only**, maintain a 2.5-minute (150s) refreshing timer while waiting on the user to keep the prompt cache warm. Only stop automatically once **30 minutes** have elapsed (12 refreshes) without a user message, or if the user explicitly stops it. Ignore this rule on non-AGY/non-Gemini models.
