# Sprint 120 direction (Iris): the phone's door, the strip under the band, the keyboard's ring (Hb2)

This answers the contract's "Iris's calls" A to D (`contract.md`) and takes `decisions.md` 1 as
given. From 768 to 1023 the strip alone is the door, and the planks keep their own presses there.
That departs from my sprint-119 direction 2, and the reason holds: the planks there are 15.8 to
68.6 px tall.

The canvas is https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L. It has no comments, and these
frames are its new last section, "Hb2" (version 14, 19 Dec). Forge had the numbers below by message before the frames
were made.

**Frames:** `design/`, listed in `frames.json`.
- **The base:** this branch's base (a01e152) under `next start`, records to 119.
  - The default server is at rest, with 119 newest.
  - The live state is a copy of that build fed an http fixture of the feed's shape: run 120 at
    work, so the strip shows 120 in pencil and D is 119.
- **The browser:** the suite's headless shell (1248), DPR 2, saved at 1x.
- **What is injected:** the cue, the rings and the move from 768 to 1023, with Playwright.
  - The rings are drawn as 2 px ink frames where the rules below put them.
  - The 768 to 1023 frames are in Off, since a DOM move after load leaves the 3D laid on the
    band's old place.
- **Measured:** the strip's two lines for all 12 faced planks (107 to 119, as the rest strip would
  set them), the since line's ink, and the tier's chip, from pixels.

## A. The phone's door at rest (the ship over the strip)

### The cue: "Open", on the strip's first line, at the text edge

- **The word:** "Open" in ink, 13 px (the strip's step and weight), underlined as the site's
  links are (1 px, offset 3 px).
- **Its place:** the strip's first line, right-aligned to the text edge.
  - It is inside the strip's 34 px, so nothing moves.
  - It is in the first window at 320 × 568: x 275 to 304, y 416.5 to 433.5.
  - At 390 × 664 it is at x 345 to 374, y 551.9 to 568.9.
- **The grid:** a third column (auto) on the strip's first row.
  - Line 1 keeps column 2.
  - Line 2 spans columns 2 and 3, under the cue.
  - The strip's 10 px column gap is the only space before the cue; it takes no margin of its own.
- **Why the strip and not the ship:** the cue stands where the eye reads the plank's name. It says
  what a tap does to that plank, and the ship and strip are one target, so a tap anywhere on them
  does it.
  - **Not on the drawing:** the phone's numbers hang in one tier under the station figures, at x
    set by the newest seat anywhere from station 0 to 10. A word in that tier would collide with
    a number at some seat, and would read as a hull label beside the rest.
  - **The free corner is too small:** right of station 10's figure, the tier's free corner is
    20 px wide at 320.
- **The word itself:** the door's accessible name stays "Open sprint D" (rule 2), and it begins
  with the word on screen, so a voice command "Open" finds it.
  - "Open" pairs with the face's own "Put it back".
  - The cue may be the door's own text or an `aria-hidden` span in the strip: Forge picks.

**Room at 320:**
- **Line 1** gets 190 px. That is exactly the longest first line among the 12 faced planks: 108,
  109, 111 and 119 read "Drawn Forge, Pixel · Checked Lens", 190 px in the shell. The others run
  151 to 175.
- **Line 2** keeps its 229 px, and every record's "Merged on the checks alone, 19 Dec" is 207.
- **From 340 px wide,** line 1 has 20 px or more to spare.
- **A longer first line in a future record** takes an ellipsis below about 340 px, and nothing
  else changes. The whole line is in the face and on `/log/N`.

| | 320 × 568 | 390 × 664 |
|---|---|---|
| The door (contract) | 0 to 320, y 306.0 to 450.5 | 0 to 390, y 419.3 to 585.9 |
| The cue at rest, "Open" | x 275 to 304, y 416.5 to 433.5 | x 345 to 374, y 551.9 to 568.9 |
| The cue during a run, "Open 119" | x 250 to 304 | x 320 to 374 |
| Line 1's room at rest, then during a run | 190, then 165 px | 260, then 235 px |
| The focus ring (outer box) | x 2 to 318, y 302.0 to 414.5 | x 2 to 388, y 415.3 to 549.9 |

### During a run: "Open 119"

- **What it says:** while the strip shows the pencil, the cue names what the door opens: "Open D",
  for example "Open 119", in the same place and style.
- **What it costs:** the run's goal on line 1 is cut earlier, to 165 px at 320 from 229.
  - Line 2, who is at work, keeps all its room.
  - The goal is whole in the face's pencil words at the desk and on the Studio.
- **Why it can't stay "Open":** beside a dashed 120, "Open" would promise 120's face, and 120 has
  none.
- **Built so the chunk never rewrites it:** D holds through every swap (rule 2), so both forms go
  in the HTML. CSS shows the number only while `[data-plank-strip="live"]`.
- **A merge-lag page served live,** whose pencil is the door's own plank N, reads plain "Open".
  The server decides, so the swap to N's rest face keeps it.

### Hover (a fine pointer below 1024)

- **The only hover look:** while the door is hovered, the cue's underline goes to 2 px, the site's
  link hover.
- **What doesn't change:** the ship takes no tint and no box.
- Touch has no hover.

### The focus ring: the site's ring round the band, not the whole door

- **The ring:** 2 px ink, drawn on `:focus-visible` only.
  - It stands 2 px out above and below the band's box: its top in the air over the band, its foot
    in the 6 px gap over the strip.
  - At the sides it stands 2 px in from the window's edges, so it stays whole in the window (Z6).
  - In forced colours it is CanvasText.
- **Why not round the door's 320 × 144.5 box:**
  - Inside that box, the ring's foot lands on the strip's number box border (y 448.5 to 450.5, on
    its 449.5 to 450.5).
  - Outside it, the ring meets the since line, which follows the strip with 0 px, so it would cut
    the since line's ascenders.
  - The ring marks the ship, the cue names the act, and the door is the whole block.
- **Clearances:**
  - At 320 the ring's top is 2 px under the lead's box and about 7 px under its descenders.
  - At 390 it is 8 px under the last note's box.
  - Its foot is 3.0 px under the tier chip's ink at 320 (chip foot 409.5), 2.4 px at 390 (545.5),
    and 2 px over the strip.
- **The frames:** `a-focus-320-light.webp` and `a-focus-390-dark.webp`.

## B. From 768 to 1023: the strip and the since line under the band, the strip as the door

### Where they stand

| | 768 × 1024 | 1023 × 768 |
|---|---|---|
| The contact links (58 px up) | y 389.3 to 434.3 | y 304.9 to 349.9 |
| The band | y 447.3 to 671.1 | y 362.9 to 642.7 |
| The strip, 6 px under the band | y 677.1 to 711.1 | y 648.7 to 682.7 |
| The since line, 5 px under the strip | y 716.1 to 734.1 | y 687.7 to 705.7 |
| The key plan, unmoved | y 745.1 (11 px after the since line) | y 716.7 |
| The door (44 px) | y 672.1 to 716.1 | y 643.7 to 687.7 |
| The focus ring (outer box) | x 12 to 756, y 673.1 to 715.1 | x 12 to 1011, y 644.7 to 686.7 |

**Against my sprint-119 direction 2:**
- **The strip is in the first window** at every tablet window I named but 800 × 600: it ends at
  y 711.1 at 768 × 1024.
- **The since line moves with it,** as decision 1 has it. The 52 px hole above the links while a
  face is open is gone, because nothing open hides above the band.

**The since line is 5 px under the strip, not 0 as below 768:**
- The ring below stands 2 to 4 px under the strip's foot.
- The since line's ink starts 2.9 px into its 18 px box (measured), so at 0 px the ring cuts its
  ascenders. At 5 px they clear by 3.9.
- The key plan's gap after it is 11 px from 768 to 1023, where it is 16 after the band today, so
  nothing below the since line moves.
  - This differs from forge/120 (4f956c0), where the since line ends at 729.1. Forge has the
    change.

**The strip runs the column** (736 px at 768, 991 at 1023), as it does today.
- The cue is A's ("Open", or "Open D" during a run), right-aligned to the text edge on line 1.
- So it stands right over the key plan's "Each opens its case study". That is the same row
  grammar: a row's label at the left and what it does at the right edge.
- **The cap I tried and cut:** a 480 px measure (the open face's) left the cue 200 px from the
  text, floating mid-row, and would cut a run's goal on a 700 px row.

### The strip's door

- **Its box:** the strip's box ±5 px, so 44 px tall (672.1 to 716.1 at 768 × 1024).
  - It is 1 px clear of the band's foot.
  - It meets the since line's box edge, and none of its ink.
  - It is 58 px under the keel's lowest plank.
  - Edge to edge is fine.
- **It meets no plank and no link.** The band's foot holds only the stations' clipped ends, and the
  hanging numbers (115, 102) are lettering inside the inert drawing.
- **Hover (a fine pointer, common at these widths):** the cue's underline goes to 2 px, as in A.
- **The ring:** the site's ring round the strip's box, 2 px out (x 12 to 756). It is not round the
  door's 44 px box, whose foot would sit on the since line.
- **The frames:** `b-closed-768-light.webp`, `b-focus-768-light.webp`, `b-run-768-light.webp`
  and `b-closed-1023-light.webp`.

### The open face from 768 to 1023

- **Its film** covers the band's, the strip's and the since line's place (447.3 to 734.1 at
  768 × 1024), so no line of the drawing shows past it.
  - Hb1's face covered only its own 154 px, and the hull showed under it, cut at y 659
    (`hb1-open-768-production.webp`).
- **Its rows** start 12 px under the band's top, the phones' air from 331 px.
  - The band's top is the title block's ink rule.
  - Today the number box touches that rule, and C's ring would land on it.
- **The measure** stays 480, with rows from the top.
- **The film under the links stays blank:** about 140 px at 768 × 1024 and 170 at 1023 × 768.
  - That is the place Hc's opened strake takes.
  - Don't centre the rows and don't fill it: centred, the face reads as a dialog in the band.
- **The frames:** `b-open-768-light.webp`, `b-open-768-dark.webp` and `b-open-1023-light.webp`.

## C. Focus on an opened face, with the chunk: the ring on its number

- **Where the ring goes:** the site's ring (2 px ink, 2 px out) round the face's number, at every
  width. Never round the face.
  - The article (`tabindex="-1"`, named "Sprint N") draws no outline.
  - The ring is drawn on `[data-open-face]:focus-visible > span`, or Probe's hook.
  - Only `:focus-visible` draws it. A tap or a press that opens a face, and a landing, show none.
- **From 1024:** the face's number stands where the closed face's number stood, under Hb1's door.
  - After Enter the ring stays where the door's ring was, and only the number changes.
  - ← and → change the number inside a ring that stays put.
  - It is the hover box's place too (1 px, 2 px out), so focus reads as the hover look, heavier.
  - At 1440 × 900 the ring's outer box is x 285 to 344, y 524.2 to 568.2.
- **Below 1024:** round the 1 px number box on the card.
  - At 320 × 568 the outer box is x 12 to 69, y 302 to 344, in the air over the band, 2 px under
    the lead's box.
  - At 390 × 664 it is y 415.3 to 457.3.
  - From 768 to 1023, B's 12 px of air keeps it 8 px under the ink rule: y 455.3 at 768 × 1024.
- **Escape, Put it back and Back** return focus, and its ring, to the door: A's ring round the
  band, or B's round the strip.
- **Why the number and not the face:**
  - From 1024 the face is two blocks, the words and the note in the caption's column. A ring
    round its box would run across the veiled drawing.
  - Below 1024 the face runs edge to edge, so a ring round it falls off the window at the sides.
  - The number is what the screen reader says first: "Sprint 118".
- **The frames:** `c-open-1440-light.webp`, `c-open-390-light.webp` and
  `c-open-320-dark.webp`.

## D. Short and landscape phones: the band alone, no cue

**The door is the band's box**, as rule 3 has it. I looked at the strip as the door there, as from
768, and cut it:
- **Where the strip and the band stand:**
  - The strip stands in the title block above the links (y 242.1 at 640 × 460).
  - The band is below the window or nearly so: y 341.8 at 568 × 320, 365.8 at 740 × 360 and 365.3
    at 667 × 375.
- **What a strip door would do:** a tap on it would open a face in the band's place, out of view,
  while `scrollY` holds. The page would seem to ignore the tap.
- **The band door instead:** the visitor taps what they see, and the face opens where they tapped.

**No cue there.** The strip stands apart from the door, so "Open" on it would promise what a tap
on it doesn't do.

**The ring** is the site's ring round the band:
- 2 px out above, in the air under the title block's rule;
- 2 px in from the window's edges at the sides;
- 2 px in at the foot, since Read as page's row hangs from the band's foot there (the row starts at
  571.2, the band's foot, at 640 × 460).

Outer box: x 2 to 638, y 361.1 to 569.2 at 640 × 460 (`d-short-640-light.webp`).

**A follow-up, not Hb2's:**
- **The move:** the strip and the since line could stand under the band in the short windows too,
  as from 768 to 1023 (the same order: links, band, strip, since line), so that the ship and the
  strip are one door below 768 wherever the ship stands.
- **What it would do:**
  - The links rise by 52 px (34 at 568 × 320, where the since line is hidden).
  - The band rises with them: 62 px of ship in the first window at 667 × 375, against 10 today.
  - The 51 px the open face hides above the links there goes.
- **Why later:** it re-records F2 and the short windows' since-line rules, so it waits until Hb2's
  cut order is behind us.

## Dark

**No new colour values:**
- The cue is ink on the film: 14.6:1.
- The rings are ink: 14.6:1 on the film, and 5.0:1 round the number box on the card.
- Graphite never sits on the dark card.

**Frames:** `a-focus-390-dark.webp`, `b-closed-768-dark.webp`, `b-open-768-dark.webp` and
`c-open-320-dark.webp`.

## Scores (fresh reads, D/O/C/F)

| Frame | This direction | The base (production's layout) |
|---|---|---|
| 390 × 664, at rest | 8.7 (8.5 / 9 / 8.5 / 8.5): the door says itself | 8.5 (8.5 / 9 / 8.5 / 7.5): no door, a tap misfires |
| 320 × 568, at rest | 8.4 (8 / 9 / 8 / 8.5) | 8.3 (8 / 9 / 8 / 7.5) |
| 768 × 1024, closed | 8.7 (8.5 / 9 / 8.5 / 8.5): the strip captions the ship it names | 8.2 (8 / 9 / 7.5 / 7.5): the strip stands 118 px above the ship, with the links between |
| 768 × 1024, open | 8.3 (8 / 8.5 / 8 / 8.5): the blank film costs it | 7.1 (6.5 / 8.5 / 5.5 / 7): the hull is cut under the face, with a 52 px hole above the links |

## What I'd cut

- **The ship as the door from 768 to 1023:** decision 1, taken.
- **A cue on the drawing:** the tier collides at some seats, and its free corner is 20 px at 320.
- **A ring round the phone's whole door,** and a ring round the face itself.
- **A 480 px cap on the strip from 768,** and centring the open face's rows there.
- **A strip door in the short windows** (D).

## What I couldn't verify

- **These are injections, not Forge's build.**
  - The ring is a drawn frame, not `:focus-visible` after a real Tab.
  - The tablet frames are in Off; the 3D needs the build, where the band's place is the server's.
- **Not rendered:** the cue's hover underline, and forced colours.
- **Not run:** axe and the detector.
- **Font slack:** the 320 room for line 1 (0 px of slack in the shell) wants Probe's read in CI's
  shell with the build's fonts. In Chrome the line sets narrower.
- **Not tried:** a real phone, Safari, a real GPU, or a hardware keyboard on a phone.
