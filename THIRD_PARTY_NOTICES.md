# Third-party notices

N is built with its own code. Some interaction and layout ideas reference open-source components found through 21st.dev's `find` search tool. No 21st.dev generation tool was used.

## 21st.dev component references (design / interaction inspiration only)

### Active UI

- **`ui/src/components/PhotoDropzone.tsx`** — the upload dropzone adapts the drag-depth, paste, preview, validation-shake and animated upload-row pattern of:
  - **Dropzone** by GooseUI (`@goosen-x`), MIT — 21st.dev component `51717`
  - **File Upload with Preview** by blocks.so / Ephraim Duncan, MIT — 21st.dev component `18108`
  Restyled for N's Fuji Morning tokens, type and copy.

- **`ui/src/components/ThreadMessage.tsx`** and **`ui/src/components/ToolSteps.tsx`** — the Daily Brief thread layout (quiet light thread, right-aligned user bubbles, inline prose, collapsed tool/thought rows) and the live checklist panel take interaction cues from:
  - **Message Thread** (21st.dev component `31661`, hirael)
  - **Thinking State** (component `50428`)
  - **AI Task List** by SmoothUI (component `23793`)
  - **Streaming Message** (component `43228`)
  - **Chat Panel** (component `53367`)
  No component code was copied; patterns were reverse-engineered from the preview screenshots and rebuilt with Narvis's own prose rendering, tool-step disclosure and Fuji Morning styling.

- **`ui/src/components/OutfitSlider.tsx`** — the 1–100 outfit slider's hairline track, bead thumb and value bubble that appears while touching the thumb follow the interaction pattern of **Range Slider** by GooseUI (21st.dev component `52776`), restyled for Fuji Morning and made local/visual-only.

- **`ui/src/components/DirectionCards.tsx`** — clickable direction cards take their selected-card cue (outlined choice with a check badge) from **Radio cards** (component `53725`) and **Choice Cards** (components `49860` / `24928`), with N's own card layout and copy.

- **`ui/src/components/FixSheet.tsx`** — the "This is wrong" side chat uses the edge-drawer / adaptive-sheet pattern shown by **Adaptive Sheet** (component `43698`), **Drawer** (component `31360`) and **Chat Composer Drawer** (component `45275`), rewritten on Radix Dialog with Fuji Morning styling.

### Reviewed and not used verbatim

Also reviewed in the same 21st.dev search pass and discarded or mined only for general feel: **File Upload** by Caliper UI (`47300`), **Image Preview Dropzone** (`18045`), **Blur Reveal** (`18544`), **Prompt Input** (`1740`), **Marks Slider** (`29217`), plus several other chat, thinking-loader, card and text-reveal previews. 21st.dev's free component retrieval was at its daily limit, so no component source was pulled; the two favourites (Message Thread and GooseUI Range Slider) were reverse-engineered from their preview screenshots.

## T3 Code (reference only for the subscription driver)

T3 Code (`pingdotgg/t3code`) is MIT licensed, Copyright (c) 2026 T3 Tools Inc. If any of its provider/session code is adapted into `brain/`, the adapted files will carry its copyright notice and this section will list them with the MIT license text.
