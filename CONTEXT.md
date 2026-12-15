# N _(placeholder name)_

Shared glossary for N. Definitions say what a thing is, not how it is built. Product detail lives in `docs/SPEC.md`.

## Language

### The stylist

**Narvis**:
The resident stylist and butler. Dry, candid, never sycophantic.

**Daily Brief**:
The core morning loop: Mode 1 plans the day and proposes style directions; Mode 2 builds and shows outfits.

**Style direction**:
A freshly generated aesthetic direction proposed in Mode 1. Not picked from a fixed list.

**Outfit**:
A set of real Closet items proposed together. Shown as a garment stack, and later as a try-on.

**Garment stack**:
An outfit card's top-to-bottom stack of the actual garments.

**Freeform Cat**:
The docked chat panel where the person can talk to Narvis and have Narvis act on the Closet, outfits, or Taste Note.

### The person's data

**Closet**:
All of the person's real items. Arranged as a visual library.

**Item**:
One piece of clothing the person owns. Described at three levels: short label, vivid description, photo.

**Profile**:
What Narvis knows about the person: build, lifestyle, where clothes are actually worn, anti-goals, and one full-body reference photo.

**Taste Note**:
The person's editable, plain-English summary of their taste. Plain lines, not scores or a diary.

**Vault**:
The local plain-file storage for everything personal: items, photos, Profile, Taste Note, ratings, history. No AI logic.

**Silent gravity**:
Memory that shapes choices without being recited. Narvis brings up the past only when it directly explains a current choice.

**Intake**:
Getting real clothes into the Closet: upload photos, let the system clean and describe them, then approve.

### The AI boundary

**Brain Adapter**:
The only door between N and the AI. Both the OpenRouter driver and the subscription driver sit behind it; nothing outside knows which is running.

**Driver**:
One implementation behind the Brain Adapter: the OpenRouter driver, or the subscription driver that drives a Harness.
_Avoid_: provider, backend, model.

**Harness**:
An installed coding tool already signed in to the person's AI subscription that N can run Narvis on (Claude Code, Antigravity, OpenCode).
_Avoid_: provider, agent, proxy.

**Prompts**:
The protected Markdown files in `/prompts` that hold every model-facing instruction. Loaded by code, never hardcoded.

**Full agent harness**:
The V1 capability where every action Narvis can take in N is a tool behind the Brain Adapter — Closet, outfits, Profile, Taste Note, item fixes, and try-on — usable from Freeform Cat with both drivers.

## Flagged ambiguities

- "Provider" means both the AI service and the installed tool. Use **Driver** for the Brain Adapter implementation and **Harness** for Claude Code / Antigravity / OpenCode.
- "Subscription proxy" is the older name for the subscription driver. It does not have to be a proxy; it may drive a Harness directly.
