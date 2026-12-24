---
name: N (working name)
description: One painted Fuji morning behind every screen, with the clothes standing on a paper hill in front of it.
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
    fontSize: "clamp(44px, 5.6vw, 80px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  conversation:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(20px, 1.75vw, 24px)"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "-0.004em"
  headline:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(40px, 4.2vw, 60px)"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "27px"
    fontWeight: 400
    lineHeight: 1.25
  voice:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "13.5px"
    fontWeight: 500
    letterSpacing: "0.01em"
  numeric:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "13px"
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
    padding: "12px 24px"
  button-ink-hover:
    backgroundColor: "{colors.ink-slate}"
  button-line:
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.pill}"
    padding: "9px 17px"
  button-line-hover:
    backgroundColor: "rgba(235, 200, 184, 0.28)"
  sheet:
    backgroundColor: "{colors.paper-garment}"
    rounded: "{rounded.sheet}"
  voice-bar:
    backgroundColor: "{colors.paper-garment}"
    rounded: "26px"
    padding: "10px 10px 10px 24px"
  chat-bubble-mine:
    backgroundColor: "rgba(235, 200, 184, 0.45)"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.bubble}"
    padding: "10px 16px"
---

# Design System: N (working name)

## Overview

**Creative North Star: "One Landscape"**

A painted Fuji morning stands behind every screen and greets you. In front of it rises the near hill: a sheet of alabaster whose crest carries the contour lines. Words sit in the open sky; clothes and work sit on the hill. How high the hill stands is how much there is to do: low in the Quiet Room; in the Daily Brief it follows the ridges you choose from.

The system refuses the dashboard of bordered cards. Structure comes from space, contour lines and shelves. It is calm and daily: movement is barely there.

**Key Characteristics:**
- One painting, never washed out and never behind working text.
- Garments stand on a shared shelf line, large, with their true colour beside them.
- Serif speaks, sans operates.
- Things condense out of ink-mist.

## Colors

Cool slate ink on warm morning paper, with peach held back for the user's own marks.

### Primary
- **Slate Ink** (#3f507b): contour strokes, the drawn horizon, focus rings, caret, quiet text actions, primary-button hover.
- **Night Ink** (#1f2633): body and headline text, filled buttons, the rating bead's rim.

### Secondary
- **Peach Mist** (#ebc8b8): selection, the user's chat bubbles (45%), inline-edit hover and focus, line-button hover, drop-target wash.
- **Warm End** (#dd9a7d): only the positive side of the rating horizon.
- **Warm Ink** (#9a4f33): the positive score numeral, the readable twin of Warm End (5.3:1 on Alabaster). The negative score takes Slate Ink.
- **Slate Ink as action:** the filled button, the current nav item, closet filter and card tab are Slate Ink (the nav, filter and tab also go medium weight). Filled-button hover deepens to Night Ink.

### Tertiary
- **Mauve Mist** (#c8b7be) and **Slate Mist** (#7989a7): fog grains, the rating gradient, the far ridge, the intake sorting tray.

### Neutral
- **Rag Paper** (#f4eae2): the foot of the lake, the item page's notes, empty photo slots.
- **Alabaster** (#f7f1eb): the paper hill, under every garment, and button text.
- **Muted Ink** (#5c6270): captions, labels, placeholders, inactive controls.
- **Hairlines** (slate ink at 14% and 28%): swatch rims, line buttons, input borders, scrollbar.

The painting uses its own literal pigments (sky, ridge, water and snow gradients in `ui/src/fog/Landscape.tsx`). They are paint, not interface tokens.

### Named Rules
**The Paint Stays in the Painting Rule.** Painted colour belongs to the landscape, which includes the direction ridges. On the hill, linework is slate and the ground is plain Alabaster.

**The Truthful Fabric Rule.** Garments sit on clean Alabaster; grain, tint and gradient never go over them.

## Typography

**Voice Font:** Newsreader (Georgia fallback), optical sizing on, italic for asides.
**Interface Font:** Inter.
**Numeric Font:** JetBrains Mono, tabular.

**Character:** A bookish serif for anything said or named, a plain small sans for anything pressed.

### Hierarchy
- **Display** (400, clamp 44 to 80px, 1.02): each screen's greeting, in the sky.
- **Headline** (400, clamp 32 to 60px): sections on the hill, item name, outfit name.
- **Title** (400, 27px): directions, intake drafts.
- **Conversation** (400, clamp 20 to 24px, 1.45): Narvis's turns.
- **Voice** (400, 20 to 22px): spec values, taste lines.
- **Body** (400, 15 to 17px): descriptions, controls, the user's own turns.
- **Label** (500, 13.5 to 14px, sentence case, Muted Ink): field names and colour names.

Nothing the user reads is under 13px, except raw tool payloads and the dev drawer.

### Named Rules
**The Three Voices Rule.** Newsreader is what is said or named, Inter is what is operated, JetBrains Mono is for figures.

## Layout

A centred 1360px column with a 32px gutter (16px on phones) under a 64px header.

- **Quiet Room:** a one-line greeting (to 132px) and the Start button in the sky, with the painting left clear. Today's outfit comes first on the hill, laid out like a Brief outfit without its rating. The Closet follows as `Terrace` rows in body order (outerwear, tops, bottoms, shoes, extras): name to 108px, pieces at rough relative size on an edge-to-edge line. A filter shows one kind as a wrapping grid. The page ends at dusk: the Taste Note in large Alabaster serif on the nearest, darkest ridge.
- **Brief, start:** the full painting, a very large greeting (to 136px) above, an 860px input bar on the water where the composer will be.
- **Brief, thread:** Narvis's first words stay in the sky; the directions rise beneath them as full-width ridges, with the summit in view above; the paper hill follows. Words keep the 1360px column; ridges and hill lines run edge to edge. The thread melts under the header; an 860px composer floats at the foot.
- **Outfits:** one to a window. Clothes in the middle on an edge-to-edge hill line, the name split large on either side (first part top left, second bottom right), pieces top right, rating and "Wear this today" bottom left. Stacks in one column when narrow.
- **Intake:** a very large greeting in the sky. Empty, the drop area is a set of closed contour rings on the hill, clear in the middle, washing peach on hover and drag. With drafts it shrinks to one line, and each piece takes a full-width row: clothes left on a hill line, name to 72px and notes beside them, buttons in a fixed 212px column at the right.
- **Profile:** a very large greeting in the sky. On the hill, each part of the profile is a full-width row on its own hill line: its name to 92px on the left, what Narvis knows beside it. The reference photo slot is the same contour rings as Intake's drop area.

On portrait screens the sky is taller and the mountain sits low, so words never cross it.

## Elevation & Depth

Flat paper with one kind of lift. Only what lies directly on the painting is lifted (the Brief's input sheet), plus the composer and the item drawer over its 25% ink scrim.

### Shadow Vocabulary
- **Sheet** (`0 1px 2px rgba(63,60,80,0.07), 0 14px 34px -18px rgba(63,60,90,0.28)`): the Brief's input sheet.
- **Bead** (`0 1px 4px rgba(31,38,51,0.18)`): the rating thumb.

### Named Rules
**The Lifted, Not Boxed Rule.** A sheet has no border. It exists to hold clothes or take input; text regions sit directly on the paper.

## Shapes

Sheets and inline-edit fields are nearly square (3px). Everything pressed is a pill or circle. The voice bar is a soft 20px; the user's bubbles are 16px with one tight corner.

The signature form is the **contour stroke**: four hand-drawn-feeling paths, stretched to width, 1px non-scaling, one to three lines 4px apart at 28%, 19% and 10% slate. Icons are Lucide at thin stroke (1 to 1.6).

### Named Rules
**The Contour, Not Rule Rule.** Dividers, shelves, drop zones, the hill's crest and the active-tab underline are contour strokes, not straight rules or boxes. Vary the seed between neighbours.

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

### Paper and Shelf (signature)
`Paper` is the near hill: Alabaster with a contour-lined crest. `Shelf` is the line clothes stand on; its ends meet, so a row of garments shares one shelf. Garments rise 8px on hover. Outfits lay upper over lower with shoes beside, on one hill line.

### Directions (signature)
`DirectionRidges`: one painted ridge per direction, pale and far to deep and near, always ending on the nearest. Night Ink on the three pale ridges, Alabaster on the two deep ones. The name leans in on hover; the chosen ridge says so with a check.

**No giant suns.** Flat discs over the painting, behind clothes or behind ridges were tried and removed at the creator's request. The painting's own small sun is the only one.

### Inputs
- **Voice bar:** bordered Alabaster, mic and send as 36px circles, a slate stipple that rises only while listening or thinking. Still at rest.
- **Inline edit:** text that is editable where it sits; peach wash on hover and focus, a slate contour underline while focused, Enter or Escape commits.
- **One text entry:** the Brief, the chat dock and Profile all use the voice bar.
- **Focus:** border turns Slate Ink with a 1px ring.

### Rating
A 3px track from 1 to 100 filled with Slate Ink, a 20px bead, the score in serif.

### The voice (chat)
Narvis has no avatar and no bubble: his words are serif on the page. Only the user's words get a bubble.

### Landscape (signature)
`Landscape` paints one still scene behind the app: sky, sun, cone with snow running down its gullies, three ridges that sink into mist, and a lake that holds the reflection.

### Motion
The one physics is fog: content dissolves into drifting grains and condenses back. The direction ridges come up one after another, once, over 1.1s, and the hill follows. Two mist banks cross the painting in 90s and 130s and hold while a field has focus. Sliders, flips and filters respond at once. Reduced motion stills all of it.

## Do's and Don'ts

### Do:
- **Do** separate with a contour stroke or space.
- **Do** keep garments on Alabaster with their true colours beside them.
- **Do** keep text in the painting on open sky.
- **Do** hold body text at 4.5:1 or better and respect reduced motion.

### Don't:
- **Don't** make a dashboard of bordered cards.
- **Don't** run linework or the mountain behind words.
- **Don't** give Narvis an avatar or a chatbot icon.
- **Don't** add movement while the user is typing or rating.
- **Don't** set prose or status sentences in the numeric font.
