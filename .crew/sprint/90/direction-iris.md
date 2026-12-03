# Sprint 90 (Gd): the card and /read, Iris's direction

My call on the composition the contract leaves to me. The frames in `design/` are prototypes, not
mocks. The card was rendered with satori from `keyPlan(caseStudies)`. `/read` is the real production
page with the entries injected. Sizes are px at the card's 1200 × 630, and token names are
`lib/site.ts`'s `LIGHT` and `LIGHT_LINES`.

## What I tried, and why the corner layout

I rendered three layouts:
- **A, the corner:** the title block on the left and the key plan on the right, as `/` sets them at
  1440.
- **B, the schedule:** the name and lead on one line, then a three-column table: title, drawing,
  figures.
- **C, elevations:** the five drawings in a row across the card, with their words under each.

C let the drawings lead, but its titles and labels wrapped to three lines in 184 px columns and its
foot was ragged. B was the tidiest, but it shrank the name to 96 and turned the drawings into an
icon column. A keeps the name and lead at today's sizes and draws the five systems in `/`'s own row
grammar, so the card shows what the first screen will show. Forge's first render was already A, so
the calls below refine it.

## The card

- **Frame.** `LIGHT.background`, ink `LIGHT.foreground`, padding 52 top, 64 at the sides, 44 at the
  bottom. Two columns: the left is 404 fixed, then a 56 gutter, and the right takes the rest (612).
- **Two bands, stacked.**
  - The top band grows. Its left cell holds the name and the lead. Its right cell holds a 2 px ink
    head rule, then systems 1 to 4.
  - The foot band's left cell holds Leads under a 1 px `LIGHT.rule`. Its right cell holds system 5
    under its own 1 px rule, and a 1 px rule under system 5 ends the key plan.
  - Built this way, Leads' rule and system 5's rule are one line, broken only by the gutter, and
    "Leads" sits on system 5's title line whatever the text does. With `leads` null, the left foot
    cell is empty and carries no rule.
- **Name.** Today's size: Sofia Sans Extra Condensed 700 at 128, line-height 0.92, letter-spacing
  −1.28. It is one text node; the 404 column wraps it to "Ruslan / Shulga" on its own. Its cap tops
  are level with the head rule (pull it up about 0.1em, 13 px).
- **Lead.** Today's size: Sofia Sans 400 at 44, line-height 1.15, `textWrap: "balance"`, 22 under
  the name. It sets as two lines.
- **Leads: shown.** It completes the title block ("VP Engineering at JPMorgan Chase." then "Leads a
  team of 7 …") and is the card's only fact about the org. Set at 24, line-height 1.3: the term in
  700 `LIGHT.muted`, 12 px of space, then the phrase in 400 ink, hanging beside the term. Give the
  phrase flex-grow 1, flex-shrink 1 and basis auto. `flex: 1` makes satori wrap every word.
- **A system's row.**
  - Padding 15 top and 16 bottom, with a 1 px `LIGHT.rule` between rows.
  - The title line is 30 tall: the title in Sofia Sans 700 at 24, line-height 1.25, on the left.
    The silhouette sits right-aligned, centred on that line, and adds no height to it.
  - The callouts start 4 under the title line, one per line, in `keyPlan`'s order, value then label
    on one baseline, 10 apart.
  - The value is Extra Condensed 700 at 30, ink, line-height 1.1, and never shrinks. The label is
    Sofia Sans 400 at 21 in `LIGHT.muted`, line-height 1.2, and wraps beside its value.
- **Silhouettes.** 160 wide, so 47.3 tall at 1.818 × the 88 × 26 box. Strokes and fills are
  attributes. Each width is given in card px divided by the scale, since I don't rely on resvg for
  non-scaling strokes:

  | Line | Width | Colour |
  |---|---|---|
  | Path | 2.25 | ink |
  | Own stages | 2 | ink |
  | Hatched and outlined stages | 1.5 | `LIGHT.muted` |
  | Hatch | 1.25 | `LIGHT_LINES.pencil` |

  Fill none, `stroke-linejoin` round.
- **The tilde.** Sofia's "~", at both widths, reads as "-" at a preview's sizes: "-55%", "-35%" and
  "-8". On the card each "~" in a value is set in **Liberation Sans Bold**, the face `/`'s
  `Figure Tilde Local` names (Arial Bold's metric twin), at the value's size and on its baseline.
  - It is a glyph swap made by spans in the card's JSX. The card is pixels, and `cardText` stays the
    verbatim source.
  - The face is vendored with Liberation's own OFL and kept out of `CARD_FONTS` (P15 holds that list
    to Sofia), as its own constant in `lib/card.ts`. Use a one-glyph subset (U+007E) if one can be
    made, else the 414 KB TTF, read only at build.
  - Measured: it reads as a wave at 600 wide, and at 360 wide on a 2× screen.
  - Fallback if the face is refused: Sofia Sans Bold's "~" at 1.25× the value (38 px), on the
    value's baseline. It reads, but it is heavy.
- **No crew lettering.** No "Key plan" head and no note: every word on the card is the owner's. The
  ink head rule is the key plan's sign, and `/` names it on arrival.
- **Fit, measured on the prototype.**
  - Row 1's title ends about 80 clear of its silhouette.
  - The longest label line ends at 1021 of 1136.
  - The foot rule sits at y 585, inside the 44 bottom padding, which starts at 586.
  - The smallest text is the labels at 21.
- **Shown 600 wide:**

  | Element | Size at 600 |
  |---|---|
  | Name | 64 |
  | Lead | 22 |
  | Values | 15 |
  | Titles and Leads | 12 |
  | Labels | 10.5 |
  | Silhouettes | 80, `/`'s own key-plan size at 1280, lines 1.1 / 1 / 0.75 |

  The name and role read first, then the five titled drawings with their figures.

## /read

`/read` stays the résumé column. Each Case studies entry borrows the two slots a résumé already has:
the drawing takes the date's place at the right of the title's line, and the figures take the meta
line's place under the title, where Work's entries put `.read-meta`.

- **DOM order** in `li.read-entry[data-system]`:
  1. the h3 and its one link, unchanged;
  2. the `aria-hidden` svg (`focusable="false"`);
  3. one `<p data-callout="i">` per callout, holding `<span>` value then `<span>` label, each one
     text node;
  4. the blurb, `.read-text`.

  No new link, heading or list.
- **Layout.**
  - The entry is a grid, `minmax(0, 1fr) auto`, column-gap 16. The h3 takes column 1, row 1; the
    svg takes column 2, row 1, `align-self: start`; every other child spans `1 / -1`.
  - Mind specificity: the svg's placement must outrank the span-all rule. My first injection lost
    to it and laid the drawing over the title.
  - The svg's right edge is on the column's, where the entry rule ends. Its path, the drawing's
    centre line, is centred on the title's first line:
    `margin-top: calc((1.3 * var(--step-lg) - <width> * 26 / 88) / 2)`.
  - The title wraps beside it (balance kept). At 390 the first title wraps; at 320, three do.
- **Size.** The key plan's own: 80 wide below 64rem and 88 from 64rem, height from the viewBox
  (24 and 26 px).
- **Lines.** `/`'s key plan exactly:
  - non-scaling strokes;
  - path 1.5 in `--foreground`;
  - own stages 1.25 in `--foreground`;
  - hatched and outlined stages 1 in `--muted`;
  - hatch 1 in `--pencil`;
  - fill none, linejoin round.

  Forced colours put every line in CanvasText, with the key plan's selector weight (Lens, sprint
  88). Sharing the key plan's silhouette markup is Forge's call.
- **Callouts.**
  - 2 px under the h3, one per line: flex, wrap, baseline, column-gap 8.
  - The label is `--muted` at the body size, line-height 1.4, `flex: 1 1 0`, `text-wrap: balance`.
  - The value is ink, `"Figure Tilde Local", var(--font-sofia-cond)`, 700, `--step-lg`,
    line-height 1.2. It is condensed at the title's step, so it reads one level under the
    underlined title.
  - The blurb starts 6 under the last callout, in place of the usual 4.
- **Print.** Same place and size, and no print rule of its own: the print block's tokens give ink
  `#111c22` for the path and the system's own parts, graphite `#3d4549` (9.8:1 on white) for the
  outside parts, and pencil `#878d91` (3.4:1) for the hatch. That meets G29's 7:1 stages and 3:1
  other lines and keeps the screen's hierarchy on paper. The entry keeps `break-inside: avoid`.
- **Measured** with the injection on production: no horizontal overflow at 320, 390 or 1440. Each
  svg is 80 × 24 at 320 and 390, inside its entry. "~55% Manual processing cut on the flagship
  workflow" fits one line at 390 (356 of 358) and wraps its label at 320.
