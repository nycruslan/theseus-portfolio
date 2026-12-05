# Sprint 96 decisions

## Forge's build: where the table moved, and why

Measured in Playwright's headless shell (the suite's browser, `devices["Desktop Chrome"]`) on a local
production build of `forge/96`. "Main" is production, read in the same shell. It matches Probe's
reads of 691a563 where he quoted them. The sweep's numbers are in `sweep.md`.

1. **One `[data-notes]` serves two placements: under the lead from 1024, and above the links below
   1024** (`components/notes.tsx`). It sits in `main > header` after the lead and before the contact
   links, so it reads and tabs in that order at every width. The flagship's note alone is the same
   block with its other four `li`s `display: none`. A row note (`p.key-note`, `components/key-plan.tsx`)
   is the last child of each `li[data-system]`. So each lead is in `/`'s HTML four times (two
   placements, each with its RSC copy), and the notes' markup comes to 1,534 B (J7: at most 2,048).
   - **The rows show exactly where fit 1 holds** (two columns from 1280: under 900 tall, or 13:8 and
     wider). Their rules sit inside fit 1's own `@media` block, since `lib/trials-fits.ts` fails the
     build when a fit's query opens twice (Probe found the throw on his bare build).
   - **Under the lead, the short names show only from 1024.** Iris's phone frames (`j-390-five`,
     `j-320-*`) draw none.
2. **The phone rule is keyed in rem:** five where `(width >= 22.5rem) and (height >= 37.5rem)`, the
   flagship's alone otherwise. At a 16 px default font that's Quill's `(min-width: 360px) and
   (min-height: 600px)` exactly, so every pinned window gets the contract's placement. A reader with
   a larger default font, whose notes take more room, gets the flagship's alone sooner.
3. **A row note meets WCAG 2.5.8 by spacing, not by padding** (J6). Padding taken back by an equal
   negative margin (the `.keel-record-link` pattern) overflows the row. Chromium's column balancing
   counts that overflow: it made the key plan 37 px taller at 1366 × 625 (band top 353.6 against
   316.5 without it). A row note's figures stand between it and its system's link (17 px or more).
   The row's foot padding, its rule and the next row's head padding (4 + 1 + 3 = 8 px, item 9) stand
   between it and the next row's link. With a 16.25 px line, a 24 px circle on the note reaches
   3.9 px past its box and the next link's 3.2 px, which leaves 0.9 px clear.
4. **Iris's guard at 1024, the note against its short name** (via Atlas). The gap is the `li`'s
   fixed 16 px flex `column-gap`, a floor that never shrinks: the note is the flex item that gives
   way and wraps. At 1024 × 768 the flagship ends 24 px from "Orchestration". With its glyphs widened
   by 0.03em or 0.08em (a wider fallback face), it wraps to two lines and the gap stays 16. No note
   wraps at 1024 in the face itself (`sweep.md`, the thresholds).
5. **Iris's ruling, the floor holds (via Atlas): from 1024 to 1279 the notes stand only where
   `[data-plan]` keeps 240 px.** W16 (tablet-window.spec) stays unedited: its floor guards the
   drawing's figures (sprint 45). The contract's table gave W16 `[data-plan]` heights of 239.3 at
   1024 × 768, 199.2 at 1180 × 740 and 224.0 at 1024 × 640.
   - **J3's table changes:**
     - 1180 × 740: five → the flagship's alone. `[data-plan]` is 282.8, as on main.
     - 1024 × 640: the flagship's alone → none. 258.0, as on main.
     - 1024 × 768 stays five under the lead (Iris's pick, 8 below). The notes stand 8 px under the
       lead from 1024 to 1279, not 10, which gives 241.3.
   - **The rule** (thresholds in `sweep.md`):
     - `@media (64rem <= width < 80rem)` sets the notes' top margin to 8 px.
     - `@media screen and (64rem <= width < 80rem) and (height < 50rem) and (aspect-ratio > 4 / 3)`
       leaves the flagship's alone.
     - `@media screen and (64rem <= width < 80rem) and (height < 42rem)` leaves none.
   - **Why that shape.** Five cost the band more the wider the window, since the name grows with it:
     they need 768 tall at 1024 wide and 796 at 1279. A single height would either drop 1024 × 768
     or break the floor at 1279. The 4:3 line meets that need at 1024 × 768, 1.3 px clear, and stays
     above it at every wider width: at 1279 wide the line is 959 tall, against the 796 five need.
     From 800 tall five fit at every width. The flagship needs at most 663 tall, so 672 leaves 6.9 px
     or more (243.6 for five at 800 tall).
   - **The cost of the shape.** It's conservative between the lines: 1180 × 790 could hold five
     (244.7) and shows the flagship's alone.
   - **Paper keeps all five,** since the hiding rules are `screen`-only, as the particulars' rule is.
   - **Readers with a larger default font:** the heights are in rem, so they grow with the font. The
     4:3 line doesn't.
6. **The row note's line is 16.25 px, not the rows' 17.55** (Iris's call via Atlas, for J9).
   - **Why.** sheet.spec's wake lettering (B2.3 the labelled bar) wants each wake date's top no
     higher than 0.5 px above the strip's centreline at 1366 × 595. A date stands 16 strip units
     under it, so it crosses once `[data-plan]` is under about 217 px.
   - **What it bought.** Main is 224.0 there. Rows at 1.35 took it to 214.5, and the dates rose
     0.6 px past the line. At 1.25 it's 218.4.
   - **The band's cost at 1.25, before item 9** (at 1.35 in brackets): 1366 × 595 5.6 px (9.5),
     1366 × 625 1.3 (5.2), 1280 × 680 24.9 (31.4), 1280 × 720 18.0 (24.5).
   - **J6's target rule still holds by spacing** (3 above).
7. **1280 × 680's band gives up 19.9 px, and the contract set no budget there** (Atlas: note it and
   carry on). `[data-plan]` is 268.4, above W3's 240. 1280 × 720 gives up 13.0 (302.8 left), and
   1280 × 800 gives up nothing. The links don't move at any of them.
8. **1024 × 768: under the lead, Iris's pick (via Atlas).** Her placement rule is to put the notes
   under the lead wherever the block fits above the band without moving the links. Under the lead
   keeps the wake's weeks from 26 Oct. In the rows it would cost the band 88 px rather than 67.
   Frames: `sweep.md`.
9. **Where the rows stand (fit 1), the compact rows' heads are 3 px, not 4** (Atlas's call, option D,
   for Iris at J9). That's each row's top padding, and the Leads row's padding top and bottom. A
   row's foot keeps 4 px.
   - **Why.** J4 asks for the same wake weeks as without the notes at 1366 × 595. The wake keeps its
     360 floor only while R = 3 × (cqh / 2 + 162 s − 73) is at least 360. That means `[data-plan]`
     of 221.7 px or more, against main's 224.0. With the 16.25 px row note alone it was 218.4, and
     the wake fell to its 200 floor: three weeks, 16 Nov on, against six from 26 Oct.
   - **What it bought.** 223.4 px, six weeks, 1.7 px over the switch.
   - **The band's cost:**

     | Window | Cost |
     |---|---|
     | 1366 × 595 | 0.6 px |
     | 1366 × 625 | 0 |
     | 1280 × 800 | 0 |
     | 1280 × 720 | 13.0 |
     | 1280 × 680 | 19.9 |

   - **The options it beat:**
     - A row note at 1.15 gave 222.4, only 0.65 px over the switch, and tightened the flagship's two
       lines under their underline.
     - 3 px all round (`--key-pad`) gave 224.0. But a note and the next system's link then sit
       23.9 px apart centre to centre, which fails J6's 2.5.8 spacing.
   - **J6 with it:** 8 px between a note and the next link, 0.9 px clear (3 above).
10. **Below 1024 a note stands only where the drawing after the title block stays in view** (Atlas's
    call in fix round 1, the logic of Iris's 240 px floor: the drawing outranks the note).
    - **The red.** W9 (phone-window.spec) wants the narrow drawing's planks and lettering inside the
      window. With the flagship's note, "Half-breadth plan" ended 12.3 px past the fold at 375 × 548
      and 0.3 px past it at 360 × 560. On main they're 40.7 and 52.7 px inside.
    - **No spacing fix fits.** Within J6 the block gives up about 13 px at most: the 10 px margin to
      6, a lone note's 2.5 px paddings, and 19 px lines to 17. That leaves under 1 px at 375 × 548.
      The flagship fits one line at 375 only without the "Notes" label beside it, and J1 requires the
      label.
    - **The rule, from W9's measure** (thresholds in `sweep.md`):
      - Five from 660 tall at 360 to 383 wide, 640 at 384 to 411, 624 at 412 to 767, 736 at 768 to
        895, and 776 at 896 to 1023.
      - The flagship's alone from 564 tall on a phone (360 to 767), 640 at 768 to 895, and 680 at 896
        to 1023.
      - Under 360 wide the flagship's alone at every height, as before. Even with no note, the strip
        follows the first window there, and W9 reads 320 × 568 with it scrolled into view.
      - None below those heights.
      - In rem, as the other queries are. At every width from 360 to 1023, each threshold keeps the
        drawing 3.7 px or more inside the window.
    - **J3's table changes:**

      | Window | Was | Now |
      |---|---|---|
      | 375 × 548 | the flagship's alone | none |
      | 360 × 560 | the flagship's alone | none |
      | 792 × 575 | the flagship's alone | none |

      The tablet window is Atlas's call: the flagship there put the wide drawing's caption 21.7 px
      under the fold, and no kept check read it.
      - Off the table, 360 × 640 goes from five to the flagship's alone. Five put its caption 16.3 px
        under the fold.
      - Every other pinned window keeps its notes: 320 × 568 the flagship's, and the other phones and
        768 × 1024 five.
11. **The trials sweep is retaken on c26178c, and two named soundings move** (Atlas: as in Ua,
    `.crew/sprint/92/decisions.md` 7). `lib/trials-sweep.json`: 13,106 windows, 748 sink, 0 sideways.
    - **Why.** With the notes in the key plan's rows, 1544 × 510 read −11.4 (it was +0.5) and
      1900 × 509 read −12.4 (it was −0.3). Both stopped being close calls.
    - **A scan by the sweep's own measure:** 14,850 off-grid windows, 1024 to 1920 wide by 4, 495 to
      560 tall by 1.
      - From 1400 wide the band's floor now meets every window between 521 and 522 tall: +0.59 at
        522, −0.41 at 521.
      - From 1024 to 1279 it lies at 523 to 526, unchanged, so 1088 × 524 still reads −0.1.
    - **NAMED is now 1088 × 524 (−0.1, sinks), 1544 × 522 (+0.6, floats) and 1900 × 521 (−0.4,
      sinks).** The two wide ones keep their widths and move up 12 px, so their labels keep their
      places on the chart. It's still one floating and two sinking.
    - **The old two join `RETIRED`.** They were public, so each answers 308 to its grid window.
