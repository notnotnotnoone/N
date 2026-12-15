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
    fontSize: "48px"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  greeting:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(30px, 2.6vw, 40px)"
    fontWeight: 400
    lineHeight: 1.24
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.25
  voice:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "11.5px"
    fontWeight: 500
    letterSpacing: "0.02em"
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
    padding: "10px 20px"
  button-ink-hover:
    backgroundColor: "{colors.ink-slate}"
  button-line:
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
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

**Voice Font:** Newsreader (Georgia fallback), optical sizing on, italic for asides.
**Interface Font:** Inter.
**Numeric Font:** JetBrains Mono, tabular.

**Character:** A bookish serif for anything said or named, a plain small sans for anything pressed.

### Hierarchy
- **Display** (400, 48px, 1.08): the Quiet Room welcome.
- **Greeting** (400, clamp 30 to 40px, 1.24, balanced): the line in the sky.
- **Headline** (400, 30 to 36px): screen and section titles, item name.
- **Title** (400, 18 to 24px): directions, outfit cards, panel headings.
- **Voice** (400, 14.5 to 16px, about 1.4): outfit notes, spec values, taste lines.
- **Conversation** (400, 18px, 1.45): Narvis's turns, the same size in the chat dock and on Profile. In the dock only his latest is Night Ink; earlier ones recede to Muted Ink.
- **Body** (400, 13px, 1.625): descriptions and help text.
- **Label** (500, 11.5px, 0.02em, sentence case, Muted Ink): field names beside or above their value.
- **Numeric** (10 to 13px): counts, scores, hex values, outfit plates.

Button text is Inter 500 at 12.5 to 13px.

### Named Rules
**The Three Voices Rule.** Newsreader is what is said or named, Inter is what is operated, JetBrains Mono is for figures.

## Layout

A centred 1360px column with a 32px gutter under a 64px header (date and weather left, four text destinations right, nothing between them).

- **Brief, plan:** one viewport. The greeting keeps the sky (600px max, at least 58vh with the header); directions auto-fit at 190px minimum on the pale water; voice bar and Build at the bottom.
- **Brief, outfits:** fixed height. A snapping row of whole cards, two, or three from 880px of container, beside a 320px chat dock.
- **Quiet Room:** welcome beside a 340px Taste Note, then an auto-fill garment grid (196px minimum) on one sheet.
- **Profile:** conversation (560px measure) beside a 420px card.

Rhythm runs 4, 8, 16, 32, 40px. Density is open around words and compact inside outfit cards.

## Elevation & Depth

Flat paper with one kind of lift. A sheet lies on the landscape; nothing else floats except the item drawer over its 25% ink scrim.

### Shadow Vocabulary
- **Sheet** (`0 1px 2px rgba(63,60,80,0.07), 0 14px 34px -18px rgba(63,60,90,0.28)`): outfit cards, the closet, intake review cards, today's pieces, the Brief's voice bar.
- **Bead** (`0 1px 4px rgba(31,38,51,0.18)`): the rating thumb.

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
- **Ink** (filled, Slate Ink): the one forward action of a screen. Hover deepens to Night Ink.
- **Line** (hairline-strong border): secondary actions, answer chips and "Wear this today". Hover takes a slate border and peach wash. Once chosen, the wear button fills with ink and takes a check; the other cards' wear buttons mute.
- **Suggestion line:** in the chat dock, suggestions are italic voice lines in Slate Ink, each under its own contour, never a cloud of pills.
- **Text:** Slate Ink with a thin Lucide plus, for adding and asking.
- **Disabled:** 45% opacity, no press. **Focus:** 1.5px Slate Ink outline, 2px offset.

### Navigation
Plain 13px words. The current one is Night Ink with a two-line contour beneath that slides between items; the same mark serves closet filters and card tabs. The item drawer's Front/Back switch is the exception, a filled pill.

### Sheets (garment cards)
Outfit cards stack upper, bottoms and shoes, separated by contour strokes, with a 12px strip of each garment's true colour down the left edge. In the closet each garment rests on its own two-line contour and rises 6px on hover.

### Inputs
- **Voice bar:** bordered Alabaster, mic and send as 36px circles, a slate stipple that rises only while listening or thinking. Still at rest.
- **Inline edit:** text that is editable where it sits; peach wash on hover and focus, a slate contour underline while focused, Enter or Escape commits.
- **One text entry:** the Brief, the chat dock and Profile all use the voice bar.
- **Focus:** border turns Slate Ink with a 1px ring.

### Rating horizon
A 1px line grading slate to warm from -50 to +50, a centre tick, a 16px bead, the signed score in mono.

### The voice (chat)
Narvis has no avatar and no bubble: his words are serif on the page. Only the user's words get a bubble.

### Landscape and Horizon (signature)
Where a screen sets text down its right side (Taste Note, Profile card, chat dock), one shared fade (`.column-fade`) takes the backdrop to paper beneath it.

`Landscape` paints behind the app and fades out over 1.1s when the greeting ends. `Horizon` is the same scene as ink and wash: same geometry, clouds, birds, treeline, mist and water, lines firmer up close, edges dissolving into the paper. It sits behind the whole app at 34% opacity, in the same frame as the painting so nothing shifts between screens, and must keep detail parity with the painting.

### Motion
The one physics is fog: content dissolves into drifting grains and condenses back. Two mist banks cross the painting in 90s and 130s and hold while a field has focus. Sliders, flips and filters respond at once. Reduced motion stills all of it.

## Do's and Don'ts

### Do:
- **Do** separate with a contour stroke or space.
- **Do** keep garments on Alabaster with their true colours beside them.
- **Do** keep text in the painting on open sky or pale water.
- **Do** hold body text at 4.5:1 or better and respect reduced motion.

### Don't:
- **Don't** make a dashboard of bordered cards.
- **Don't** run linework behind words, except the faint backdrop.
- **Don't** give Narvis an avatar or a chatbot icon.
- **Don't** add movement while the user is typing or rating.
- **Don't** set prose or status sentences in the numeric font.
