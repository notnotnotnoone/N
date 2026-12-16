---
name: N (working name)
description: One Fuji-morning landscape, painted when it greets you and drawn in contour lines when there is work to do.
colors:
  paper-ground: "#f4eae2"
  paper-garment: "#f7f1eb"
  mist-peach: "#ebc8b8"
  mist-mauve: "#c8b7be"
  mist-slate: "#7989a7"
  ink-slate: "#3f507b"
  ink-primary: "#1f2633"
  ink-muted: "#5c6270"
  hairline: "rgba(63, 80, 123, 0.14)"
  hairline-strong: "rgba(63, 80, 123, 0.28)"
  rating-warm: "#dd9a7d"
typography:
  display:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(42px, 4.8vw, 66px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.028em"
  greeting:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(32px, 3.3vw, 50px)"
    fontWeight: 400
    lineHeight: 1.14
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(38px, 4.2vw, 56px)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.012em"
  voice:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "-0.005em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    letterSpacing: "0.01em"
  numeric:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "11px"
    fontFeature: "tnum"
rounded:
  sheet: "3px"
  bubble: "16px"
  voice-bar: "20px"
  pill: "999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "32px"
  xl: "40px"
components:
  button-ink:
    backgroundColor: "{colors.ink-primary}"
    textColor: "{colors.paper-garment}"
    rounded: "{rounded.pill}"
    padding: "11px 22px"
  button-ink-hover:
    backgroundColor: "{colors.ink-slate}"
  button-line:
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.pill}"
    padding: "8px 15px"
  button-line-hover:
    backgroundColor: "rgba(235, 200, 184, 0.28)"
  sheet:
    backgroundColor: "{colors.paper-garment}"
    rounded: "{rounded.sheet}"
  voice-bar:
    backgroundColor: "{colors.paper-garment}"
    rounded: "{rounded.voice-bar}"
    padding: "14px 16px 36px"
  chat-bubble-mine:
    backgroundColor: "rgba(235, 200, 184, 0.45)"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.bubble}"
    padding: "10px 16px"
---

# Design System: N (working name)

## Overview

**Creative North Star: "One Landscape"**

A Fuji morning on rag paper. On the Daily Brief it is a full-window painting that greets you; once there is work to do the paint drains away and only its drawing remains, as a faint ink-and-wash backdrop and as contour strokes that divide, shelve and mark. The clothes then lead.

The system refuses the dashboard of bordered cards. Structure comes from space, contour linework and a few sheets of warm alabaster lying on the paper. It is calm and daily, not a showpiece: movement is barely there.

**Key Characteristics:**
- Warm paper, slate ink, no saturated accent; the garments supply the colour.
- A wavy contour stroke where another system would draw a rule or a box.
- Serif speaks, sans operates, mono counts.
- Things dissolve into ink-mist and condense out of it.

## Colors

Cool slate ink on warm morning paper, with peach held back for the user's own marks.

### Primary
- **Slate Ink** (#3f507b): contour strokes, the drawn horizon, focus rings, caret, quiet text actions, primary-button hover.
- **Night Ink** (#1f2633): body and headline text, filled buttons, the rating bead's rim.

### Secondary
- **Peach Mist** (#ebc8b8): selection, the user's chat bubbles (45%), inline-edit hover and focus, line-button hover, drop-target wash.
- **Warm End** (#dd9a7d): only the positive side of the rating horizon.
- **Warm Ink** (#9a4f33): the positive score numeral, the readable twin of Warm End (5.3:1 on Alabaster). The negative score takes Slate Ink.
- **Dawn** (#f6d8c8) and **Dusk** (#dfe2ec): the page ground grades from Dawn at the top through Rag Paper to Dusk at the foot, like the sky of the painting. Atmosphere only; garments and sheets stay on clean Alabaster. The right-hand column fade is tinted a warm peach to match.
- **Slate Ink as action:** the filled button, the current nav item, closet filter and card tab are Slate Ink (the nav, filter and tab also go medium weight). Filled-button hover deepens to Night Ink.

### Tertiary
- **Mauve Mist** (#c8b7be) and **Slate Mist** (#7989a7): fog grains, the rating gradient, the far ridge, the intake sorting tray.

### Neutral
- **Rag Paper** (#f4eae2): the ground of every screen.
- **Alabaster** (#f7f1eb): under garments, inputs and button text.
- **Muted Ink** (#5c6270): captions, labels, placeholders, inactive controls.
- **Hairlines** (slate ink at 14% and 28%): swatch rims, line buttons, input borders, scrollbar.

The painting uses its own literal pigments (sky, ridge, water and snow gradients in `ui/src/fog/Landscape.tsx`). They are paint, not interface tokens.

### Named Rules
**The Paint Stays in the Painting Rule.** Full painted colour belongs to the greeting. Everywhere else the landscape is ink on paper with a light wash of the same pigments (`Horizon`), and interface linework stays slate.

**The Truthful Fabric Rule.** Garments sit on clean Alabaster; grain, tint and gradient never go over them.

## Typography

**Voice Font:** Newsreader (Georgia fallback), optical sizing on, regular 400 only, italic for asides.
**Interface Font:** Inter, 400 and 500 only.
**Numeric Font:** JetBrains Mono, 400 and 500, tabular.

**Character:** The serif is set large and given room; it carries the morning, the names and the verdict. A plain small sans operates everything; mono only counts and labels the plates.

### Hierarchy
- **Display** (400, clamp 42 to 66px, 1.02, -0.028em, balanced): the Quiet Room welcome.
- **Greeting** (400, clamp 32 to 50px, 1.14, -0.022em, balanced, 660px max): the line in the sky on the Daily Brief.
- **Headline** (400, clamp 38 to 56px, 1.04, -0.025em, balanced): screen titles such as Intake. Item Detail names sit at clamp 32 to 40px; section headings run 32 to 36px (Closet 36, Profile 32), panel headings 24 to 27px (Freeform Cat 27, Taste Note 24).
- **Title** (400, 21 to 25px, 1.12 to 1.15, -0.01em, balanced): directions 25px, outfit cards 22px, intake items 21px.
- **Voice** (400, 15.5 to 21px, 1.35 to 1.45, slight negative tracking): outfit notes 15.5px, taste lines 16.5px, garment names in the closet and every spec value 17px, Narvis's chat turns 19px, the line under the Quiet Room welcome 20px italic, Profile questions 21px.
- **Conversation** (400, 19px, 1.42, -0.003em): Narvis's turns in the chat dock; Profile runs at 21px. In the dock only his latest is Night Ink; earlier ones recede to Muted Ink.
- **Body** (400, 13 to 14px, 1.5 to 1.6): direction lines, helper text and input text at 14px; dense card specs and captions at 13px. Prose wraps pretty.
- **Label** (500, 12px, 0.01em, sentence case, Muted Ink): field names beside or above their value.
- **Numeric** (10.5 to 14px): plate numbers 11px, the Closet count 12.5px, rating scale marks 10.5px, the signed score 14px, hex values 11.5px.

Button text is Inter 500 at 13 to 14px. Headings balance their lines; nothing in the voice font is synthetically bolded.

### Named Rules
**The Three Voices Rule.** Newsreader is what is said or named, Inter is what is operated, JetBrains Mono is for figures.

**The Shared Plate Rule.** The numbers are one system: the plan's five directions carry 01–05 above their contours, the outfit cards carry 01/05, and Freeform Cat's "point at one by number" points at both. Plates are the only numerals on the plan.

## Layout

A centred 1360px column with a 32px gutter under a 64px header (date and weather left, four text destinations right, nothing between them).

- **Brief, plan:** one viewport. The greeting keeps the sky (660px max, at least 58vh with the header); directions auto-fit at 190px minimum on the pale water, each with its plate above its contour and a short colour-story thread of its real pieces beneath its line; voice bar and Build at the bottom. On windows shorter than 820px a patch of paper (`.plan-wash`) rises behind the plan so the directions stay on pale ground when the ridges ride up.
- **Brief, outfits:** fixed height. A snapping row of whole cards, two, or three from 880px of container, beside a 340px chat dock.
- **Quiet Room:** welcome beside a 340px Taste Note, then an auto-fill garment grid (196px minimum) on one sheet.
- **Profile:** conversation (580px measure) beside a 420px card.

Rhythm runs 4, 8, 16, 32, 40px. Density is open around words and compact inside outfit cards.

## Elevation & Depth

Flat paper with one kind of lift. A sheet lies on the landscape; nothing else floats except the item drawer over its 25% ink scrim.

### Shadow Vocabulary
- **Sheet** (`0 1px 2px rgba(63,60,80,0.07), 0 14px 34px -18px rgba(63,60,90,0.28)`): outfit cards, the closet, intake review cards, today's pieces, the Brief's voice bar.
- **Chosen sheet** (`0 2px 4px rgba(63,60,80,0.08), 0 30px 48px -22px rgba(63,60,90,0.46)`): the outfit chosen to wear today, lifted 4px above its neighbours.
- **Bead** (`0 1px 4px rgba(31,38,51,0.18)`): the rating thumb.
- **Ink hover** (`0 10px 22px -14px rgba(31,38,51,0.65)`): a filled button under the cursor.

### Named Rules
**The Lifted, Not Boxed Rule.** A sheet has no border. It exists to hold clothes or take input; text regions sit directly on the paper.

## Shapes

Sheets and inline-edit fields are nearly square (3px). Everything pressed is a pill or circle. The voice bar is a soft 20px; the user's bubbles are 16px with one tight corner.

The signature form is the **contour stroke**: four hand-drawn-feeling paths, stretched to width, 1px non-scaling, one to three lines 4px apart at 28%, 19% and 10% slate. Icons are Lucide at thin stroke (1 to 1.6).

### Named Rules
**The Contour, Not Rule Rule.** Dividers, shelves, section marks, drop zones and the active-tab underline are contour strokes, not straight rules or boxes. Vary the seed between neighbours.

## Components

### Buttons
Quiet pills that give slightly when pressed (scale 0.97, 140ms).
- **Ink** (filled, Slate Ink, 13.5px, 11px 22px): the one forward action of a screen. Hover deepens to Night Ink, adds a soft ink shadow, and nudges a trailing arrow (`.btn-arrow`) 3px right.
- **Line** (hairline-strong border, 13px, 8px 15px): secondary actions, answer chips and "Wear this today". Hover takes a slate border and peach wash. Once chosen, the wear button fills with ink and takes a check; the other cards' wear buttons mute.
- **Suggestion line:** in the chat dock, suggestions are italic voice lines in Slate Ink, each under its own contour, never a cloud of pills. Hover leans the line 6px to the right under a peach wash.
- **Text:** Slate Ink with a thin Lucide plus, for adding and asking.
- **Disabled:** 45% opacity, no press. **Focus:** 1.5px Slate Ink outline, 2px offset.

### Navigation
Plain 13.5px words. The current one is Night Ink with a two-line contour beneath that slides between items; the same mark serves closet filters and card tabs. The item drawer's Front/Back switch is the exception, a filled ink pill that slides between the two options.

### Sheets (garment cards)
Outfit cards stack upper, bottoms and shoes, separated by contour strokes, with a 12px strip of each garment's true colour down the left edge. Notes are never clipped; the garment stack gives up the space. The outfit chosen to wear today lifts 4px, takes the Chosen sheet shadow, turns its plate to Night Ink, warms the top-right of the sheet with a peach wash, swaps its check for the small sun mark and inks its button in. On the Quiet Room, today's pieces condense onto a small ticket that carries the sun mark, "Chosen today" and the outfit's name.

A card still forming shows its real plate number, title and colour thread on a thin sheet of paper, with "Coming out of the fog" and three slowly breathing ink drops (`.forming-dot`). No generic spinner.

In the closet each garment rests on its own two-line contour, rises 8px and darkens that contour on hover. Its one true `vibe` line sits in italic Newsreader beneath the colour name, invisible at rest and surfacing on hover or keyboard focus without moving the card. Garment names are set in Newsreader at 17px, the same voice as item names elsewhere; colour names stay Inter at 12px.

### Taste Note
Lines are Newsreader at 16.5px, each over its contour. A new line — added here or by Narvis in the chat — lands under a peach wash that dries over about 1.9s (`.fresh-ink`).

Deleting a taste line or a profile field is forgiven: an inline "Line removed / Removed. Put it back" status sits where it happened for seven seconds, with an Undo2 arrow, and restores the item at its old place. Deleting a direction on the plan leaves the same quiet "Direction removed. Put it back" line in the actions row.

### Corrections, waiting and completion
- **Item corrections:** When Narvis concedes a "This is wrong" argument, the changed spec row (True colour or Vibe) lands under the wet-ink wash, and arguing about a named shade repaints the swatch, the hex label and the garment itself through a small shade table so the outfit colour rails follow the correction. A quiet `F` keycap beside the Front/Back tabs teaches the flip shortcut.
- **Budget arguments:** In Intake, cleaning narrates one serif-italic line per phase — "Cutting out backgrounds.", "Pairing fronts with backs.", "Writing the notes." — then each approved card receives a slightly tilted ink-ring stamp with a check, 380ms, staggered 70ms per card under "Approve all". Once the last piece is in, the header says how many pieces folded into the closet.
- **Profile:** Each question shows its `01 / 03` count with three small contour ticks; the current tick is strongest. An answer lands in the Profile Card under the wet-ink wash (the build line, or the newest list item). When the last answer is in, an "Open the Daily Brief" ink button replaces the input so the conversation has an exit. A chosen reference photo gets a small "In place · click to change" tag.

### Inputs
- **Voice bar:** bordered Alabaster, 14px input text, mic and send as 36px circles, a slate stipple that rises only while listening or thinking. Still at rest.
- **Inline edit:** text that is editable where it sits; peach wash on hover and focus, a slate contour underline while focused, Enter or Escape commits.
- **One text entry:** the Brief, the chat dock and Profile all use the voice bar.
- **Focus:** border turns Slate Ink with a 1px ring.

### Rating horizon
A 1px line grading slate to warm from -50 to +50, a centre tick, a 17px bead, the signed score in mono. The bead takes the temperature of the score as it moves: slate ink on the cool side, warm peach on the warm, Alabaster at zero.

### The voice (chat)
Narvis has no avatar and no bubble: his words are serif on the page. Only the user's words get a bubble. When his reply changes something, a small `CornerDownRight` receipt line under his words says exactly what happened ("Swapped: navy chore jacket in #2", "Pulled #3 on you", "Added to your Taste Note"). The waiting fog carries a visually hidden "Narvis is thinking." line.

### Landscape and Horizon (signature)
Where a screen sets text down its right side (Taste Note, Profile card, chat dock), one shared fade (`.column-fade`) takes the backdrop to paper beneath it. On short windows the Daily Brief plan gets the same treatment through `.plan-wash`, a soft paper patch that only appears under 820px of height.

`Landscape` paints behind the app and fades out over 1.1s when the greeting ends. `Drawing` is the same scene as ink and wash: same geometry, clouds, birds, treeline, mist and water, lines firmer up close, edges dissolving into the paper. It sits behind the whole app at 46% opacity, in the same frame as the painting so nothing shifts between screens, and must keep detail parity with the painting.

**The sky answers.** When today's context mentions rain (or walking, cold, a wash), `setRainy(true)` turns the painted morning: a cool slate wash settles over the sky and fine slate rain strokes fade in across 1.2s. Rain is clipped to the sky below the header and above the waterline, and masked to fade in past the greeting's 660px column, so it never crosses the header, the greeting, the directions or the voice bar. Replanning without wet context clears it. It lives inside `.paint`, so it drains with the colour when outfits arrive.

### Motion
The one physics is fog: content dissolves into drifting grains and condenses back. Two mist banks cross the painting in 90s and 130s and hold while a field has focus. Small responses are deterministic and in the same hand: arrows nudge on hover, suggestion lines lean, the chosen sheet lifts and takes its wash, approval stamps land with one 380ms tilt and a 70ms sibling stagger, forming cards breathe three dots, what you chose to wear condenses onto its ticket on the Quiet Room, the rating bead warms or cools, the Front/Back pill slides, and edits dry from wet ink. With reduced motion, fog swaps are instant (`useFogSwap` skips the hold, never leaving a blank gap), forming dots stop, rain appears with no fade, the mist stops, and the rest collapses to instant state changes while keeping all meaning.

## Do's and Don'ts

### Do:
- **Do** separate with a contour stroke or space.
- **Do** keep garments on Alabaster with their true colours beside them.
- **Do** keep text in the painting on open sky or pale water.
- **Do** hold body text at 4.5:1 or better and respect reduced motion.
- **Do** let the room notice the user: weather in the sky, real colour threads on the plan, Narvis's edits landing visibly, and a way to put back anything removed.
- **Do** make waiting informative — name the real title, colours or step instead of showing an anonymous spinner.

### Don't:
- **Don't** make a dashboard of bordered cards.
- **Don't** run linework behind words, except the faint backdrop; keep rain clipped to the sky.
- **Don't** give Narvis an avatar or a chatbot icon.
- **Don't** add movement while the user is typing or rating.
- **Don't** set prose or status sentences in the numeric font.
- **Don't** delay a deterministic action for ceremony, or leave a person with no next step after a completion.
