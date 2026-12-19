# Sprint 119 direction (Iris): any plank opens (Hb)

Answers to `.crew/sprint/116/plan.md` question 7 ("Open for Hb") and my items in
`.crew/sprint/118/decisions.md` 14. The canvas is https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L,
which has no comments. Its sprint-116 frames are in `.crew/sprint/116/design/`. This sprint's
frames are its new last section, "Hb, any plank opens" (version 13, 18 Dec), with a note on why
the extras left the space under the words.

**Frames:** fifteen in `.crew/sprint/119/design/`, listed in `frames.json`, with production
beside the change at four windows.
- **The base:** this branch's build (981e1dd) with no feed, so the page is at rest with 118
  newest. The open face is injected with Playwright.
- **The browser:** the suite's headless shell (1248, Chromium 156) at DPR 1, with the fonts the
  build serves.
- **Production:** shot at 18:41 UTC, live, which is Ha.
- **What was measured:** all 21 merged planks, plus one stress record. It puts the longest "went
  wrong" on file (96's, 132 characters) on 99's seat and goal.

**One change to the canvas.** The open face's extras ("went wrong" and the four controls) leave
the face and take the band caption's column.
- **Why:** the canvas's 1440 frame set them under the face's words. From 1024 to 1365 that runs
  them across the hull's top lift and over planks' own boxed seats (answer 1).
- **The effect:** from 1024 the face keeps its closed place and size in every state. Opening a
  plank changes what the sky says, not where it says it.
- **One grammar for both drawings:** the 3D and the 2D share it, so with no script nothing of the
  face crosses a plank (answer 3).

## 1. The open face from 1024

**The face is the closed face's box, unchanged:** the wide form from 1366 and the narrow form
below it; the full form over the settled model and the flat form on the 2D sheet. One face shows
in the sky at a time, and the newest's (or the pencil's) hides while another plank is open.

| | 1366 × 625 | 1024 × 768 |
|---|---|---|
| Band (`[data-plan]`) | y 311.3 to 561 | y 457.2 to 698.5 |
| The face's number | x 299 | x 258 |
| Its words | x 357 to 857, y 320 to 379 | x 312 to 762, y 464 to 516 |
| The strake's column | x 885 to 1235 | x 784 to 984 |
| The note (`.band-caption`'s box) | x 39 to 275 (236 px), from y 323 | x 39 to 243 (204 px), from y 469 |
| The note's foot, at its longest | y 482 (79 px clear of the band's foot) | y 647 (52 px clear) |

**The note** stands in the caption's box: 23 px in, 10 px down and its width (204 to 236 px).
- **The caption** ("The Theseus is this site.", the since sentence and the key) hides
  (`visibility`) while a face is open, and returns when it closes. Nothing moves.
- **"Went wrong"** is set in the caption's title style (13 px, 600, ink).
- **The sentence:** 4 px under it, ink, 13/19, `text-wrap: pretty`. It runs 3 to 6 lines.
- **The controls:** 12 px under the sentence, two rows of 24 px links in ink, underlined as the
  site's links are.
  - Row 1: "Its record" (61 × 24) and "Put it back" (65 × 24), 20 px apart.
  - Row 2: "‹ 106" and "108 ›" (27 to 34 × 24), 16 px apart.
  - A plank at either end of merge order shows one step, and the other slot stays empty.
- **Other windows:** at 1100 × 800, 1200 × 700 and 1440 × 900 the longest note ends 71, 77 and
  119 px clear of the band's foot.

**The veil:** film at 0.55 over `[data-plan]`'s box.
- **Under it:** the 3D canvas or the 2D sheet, the construction lines, every hull number and
  leader, and the keel's lettering.
- **Over it:** the open plank's boxed number (Ha's box, moved to it), the face and the note.
- **The 3D seat stays seated in Hb.** Opening it is Hc's job.

**What it covers: no word lies over the drawing.** Over all 22 seats, the face and the note cover
0 hull numbers and 0 seats at five windows: 1440 × 900, 1366 × 625, 1200 × 700, 1100 × 800 and
1024 × 768.

The canvas's arrangement, with "went wrong" and the links under the words, did this:

| Window | What it covered |
|---|---|
| 1024 × 768 | 110, 117, 101 and 114 at every seat, including the own seats of 110, 117, 101 and 114 (0.0, 0.1, 0.2, 1.1) |
| 1100 × 800 | 110's and 117's own seats |
| 1200 × 700 | 110's own seat |
| 1366 × 625 | 110's own seat (under "111 ›"), unless the steps' gaps narrow to 16 px |

The frame `open-x-1024-under-110.webp` shows it.

**The face's number at rest** (Ha's settled question 1 made it a link in Hb):
- It links to `#N`, with no underline and a target of at least 24 × 24.
- On hover it takes the hull number's box (1 px ink, 2 px out), so the face's number and the
  boxed seat read as one mark.
- Focus takes the site's ring.

**Motion in Hb:**
- A 200 ms opacity fade on the veil, the note, the caption and the two faces, as a transition,
  so it also runs with no script. Off gets a cut.
- Hc replaces the fade with the unloft in Full.
- **Focus on opening:** it moves to the face, so its number and goal are read first. With no
  script, `:target` sets the same starting point.

**Scores** (fresh reads, D/O/C/F):

| Frame | This direction | The canvas's arrangement |
|---|---|---|
| 1440 × 900, open | 9.2 (9 / 9.5 / 8.5 / 9.5) | 9.1 |
| 1366 × 625, open | 9.2 | 9.1 (its link row crosses the stern tip) |
| 1024 × 768, open | 9.0 (8.5 / 9.5 / 8.5 / 9.5) | 7.9 (7.5 / 9 / 6.5 / 8) |

## 2. The phone face: "went wrong" and the four 44 px controls

**The face takes the place of the ship, the strip and the since line.** The since line hides
while a face is open: it counts planks on a ship that isn't on screen. Nothing below moves, and
the contact links stay at 558.5 (320 × 568) and 649.9 (390 × 664).

| | 320 × 568 | 390 × 664 |
|---|---|---|
| Its place | y 306.0 to 467.4 (161.4 px), x 16 to 304 | y 419.3 to 603.0 (183.7 px), x 16 to 374 |
| Two lines of "went wrong" | 154 px, foot 460.0 (7.4 clear) | 154 px, foot 573.3 |
| Three lines | not allowed (below) | 171 px, foot 590.3 (12.7 clear) |

**Its rows, from the ship's top:**
1. **The strip's number box** (24 px display in a 1 px ink box on the card, at least 46 × 34).
   Beside it, the goal at 13/17, 500, in 1 or 2 lines. All 22 goals fit 2 at both windows.
2. 4 px, then "Drawn … · Checked … · Tested …" on one line (all 22 fit 288 px). Then "Merged on
   the checks alone, 13 Dec" on one line. Both 13/17.
3. 4 px, then "Went wrong" in graphite and the sentence in ink, 13/17.
   - **From 360 px windows:** up to 3 lines.
   - **Below 360:** 2 lines, cut with an ellipsis by `line-clamp`. The whole sentence stays in the
     text, so a screen reader and Probe's oracle read all of it, and "Its record" sits right
     under it.
   - **The cost at 320:** 10 of 21 records clamp: 98, 100 to 105, 115, 116 and 117.
4. **One 44 px row of controls.**
   - "Its record" and "Put it back" from the left, 20 px apart.
   - "‹ 114" and "116 ›" at the right end, each 44 × 44.
   - All four end at y 460 at 320 × 568, inside the window.

**Why 360:** the room grows 0.32 px per px of width. It is 174.2 px at 360 (3.2 px over three
lines) and 171.0 at 350, which is exact and too tight.

**The controls' order changes** from decision 9's "‹ 113, Its record, Put it back, 115 ›" to
"Its record, Put it back, ‹ 113, 115 ›" at every width.
- **Why:** the desk note sets them in two rows. One DOM order then serves every width with the
  visual order equal to Tab's, and no `order` trick on focusable elements.
- **What it reads as:** the actions first and the walk as a pair, not chevrons flanking the face.
  That pair read as a carousel, my objection from sprint 116.

**From 768 to 1023 the strip moves under the band** (my sprint-118 item). The ship and strip are
then one door there too.
- **The face opens in their place, as on a phone,** with its measure at min(column, 480 px).
  There is 264 px of room at 768 × 1024.
- **The strip stays in the first window** at 768 × 1024 (it ends at y 729), 820 × 1180,
  834 × 1112, 900 × 700 (668), 1000 × 700 and 1023 × 768. Only 800 × 600 puts it 8 px under the
  fold.
- **Today the strip is 118 px above the ship,** with the contact links between them.
- **The strip's number stays a literal 24 px there** (decision 10). One strip, one size.

**Scores:** 390 × 664 8.6 and 320 × 568 8.1, level with the canvas's stepper frames, which had no
"went wrong".

## 3. No script, `/#107`

- **The face:** the flat form's two lines in the sky, on their own film and 4 px clear of the 2D
  sheer at every seat (Ha), plus the note and the veil.
- **Knockout: none needed.** No line of the face crosses a 2D plank, because the extras sit in
  the caption's column, where the drawing never reaches.
- **The seat open, in Fc's look.**
  - The plank is gone: its link is hidden.
  - The hull's inside shows through the seat: the film at brightness 0.61 (light) or 0.55
    (dark), Fc's `--inside`.
  - So do the station frames: graphite at 1.5 px, pencil in dark.
  - Above the veil: the seat's edge in ink at 1.5 px, non-scaling, and its number in ink, boxed.
  - **What this needs:** the inside rect and the frames under the planks on every sheet, not
    only when a replay is served.
  - **CSS can't match a target's id to `data-sprint`,** so one small rule per sprint is
    expected: 22 rules, weighed in E23.
- **A landing on `/#N` skips the week's replay.**
  - With no script, the 2D beats turn off under `:has(:target)`.
  - With script, the 3D moment doesn't play, and `theseus:seen` doesn't advance.
  - **Why:** the replay would seat the open plank again and hide its box (Ha's must-fix 4 hook).
- **Back** closes the face.
- **Score:** 8.8 (8.5 / 9 / 8.5 / 9.5), against the canvas's 8.7, whose lines crossed the
  veiled planks.

## 4. A no-script face below the newest carries no strake

- **The no-script face is the flat form,** which carries no strake at any plank, the newest's
  included. The seat shown open is the plank's shape, in place.
- **The HTML therefore adds words only.** The newest's full form keeps its strake (Ha).
- **With script, in Full and Calm,** the chunk draws the opened plank's strake into the full form
  before it shows. The full form waits for the settled model anyway.
- **The phone face has no strake at any width,** as the canvas drew it.

## 5. Dark

**No new colour values.** Every label stands on the film, on its own knockout or in the note, so
the plan's `#b9c2c5` isn't needed.

| Pair (dark) | Contrast |
|---|---|
| Ink on film | 14.6:1 |
| Graphite on film | 7.8:1 |
| Copper on film | 7.4:1 |
| Ink on the card (the phone's number box, a 24 px bold number) | 5.0:1 |

**Graphite never sits on the dark card,** where it is 2.7:1.

**The dark open face:**
- The veil is the dark film at 0.55.
- The boxed number keeps its dark chip (`--box-ground`) and an ink box.
- The 2D inside comes out near-black (`#090e0f`), with pencil frames and an ink edge. It reads as
  a hole (`open-n-1024-2d-dark-107.webp`).

**Veiled lettering under the open face:**
- It falls to 2.8:1 (light) and 3.9:1 (dark). That is by design, as the canvas's 1440 frame had
  it.
- It is the drawing's `aria-hidden` lettering, made inactive by the veil, and every number is
  also in its face and on `/log/N`.
- Only if axe flags it is the exception accepted, by name; Probe scopes it.
- The open plank's own number stays in ink.

**Phones in dark** (`open-n-390-dark-104.webp`, `open-n-320-dark-115.webp`) take the light
layout unchanged.

**Scores:** 1366 × 625 dark open 9.1 (the unlettered 0.1 strake reads as a grey bar; 9.2 with
item 4 of answer 6), 1024 2D dark 8.8, 390 dark 8.6, 320 dark 8.1.

## 6. My sprint-118 items

| Item | Goes to | Why |
|---|---|---|
| The station lines' nubs | **Hb** | The flat form is now the no-script face at every seat. Under the form's span no station line may show between its fill and the 2D sheer; today they stand as 1 px nubs on the gunwale at 1366 × 625. Read from pixels at 1024 × 768, 1366 × 625 and 1440 × 900. Forge picks the means: the fill run down to the sheer, or the lines clipped. |
| One 18 px pitch from 1024 | **Cut** | At 1024 × 768 the 2D sheer's highest point is 40.8 px under the band's top, and today's 16 px lines end at 36. At 18 px, line 2 ends at about 40, under Ha's 4 px rule wherever it reaches the bow. The 20 px pitch from 1366 stays. |
| A 120 to 160 ms crossfade at the settle | **Hc** | It is motion, and Hc owns all new motion and times the face against the loft and the replay. B3.1 (LCD text at the hand-off) is read in that build. |
| The strake's number on its face from 1366 | **Hb** | Hb shows all 22 strakes, and the long ones read as empty input fields without it (0.1, 1.1 and 1.2 run 11.5 to 14.6 long for their depth; see the 1366 dark frame). The number goes at the deepest station, 13 px, in ink on the card (16.6:1 light, 5.0:1 dark). It is led out to the right, as now, where the strake is under 17 px deep there, and always in the narrow form. |
| The strip under the band from 768 to 1023 | **Hb** | Answer 2. |

## What I'd cut

- **The canvas's open arrangement,** with "went wrong" and the links under the words, at every
  width: answer 1 replaces it.
- **The veil over the caption.** The caption hides instead, and the note takes its box.
- **The 18 px pitch** (answer 6).
- **Strakes on no-script faces** (answer 4).
- **The week's replay on a landing at `/#N`** (answer 3).

## What I couldn't verify

- **These are injections, not Forge's build.**
  - The 2D open seat was drawn as an SVG copy above an overlay veil. A build may instead recolour
    the drawing under the veil; the look is what's specified.
  - The 2D frames were taken in Off with script, which is the sheet no script shows. No frame was
    taken with JavaScript disabled.
- **Not rendered:** the 3D seat open (Hc), the fade, focus rings on the new links, and the face
  from 768 to 1023 (only its room was measured).
- **Not run:** axe and the detector on the open state.
- **Not tried:** a real GPU, Safari, Firefox or a real phone.
- **Fonts:** heights come from CI's shell with the build's own fonts. 360's 3.2 px of slack still
  wants Probe's read in CI.
- **The canvas:** its new section carries these frames. I didn't render the canvas after
  updating it.
