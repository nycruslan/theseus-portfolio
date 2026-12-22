# Sprint 124: Room (La)

**Size M.** Forge builds, including the chunk's loft constants. Probe writes the checks first, in
the prefix Probe picks (one that can't be confused with the kept L clauses, such as "L3's, kept").
Iris directs the forms and draws the open face's place first, and Lens reviews. The plan is
`.crew/sprint/123/plan.md`, "La", and decision 7 governs where the two differ.

## The outcome

From 768 px wide, a visitor who lands on `/` finds the whole ship drawn about twice as large under
the same title block. At 1440 × 900 the band is 130 px taller, because the title block takes the
compact form production already shows at 1440 × 899. At 1366 × 625 and 1024 × 768 the band keeps
its box, and its words move aside so the hull can fill it. Every plank is still in view and
numbered, nothing is cropped, and the newest plank says when it was laid. Phones are unchanged.

**Today** (production, 20 and 21 Dec), measured as the hull's painted box:
- 838 × 211 at 1440 × 900;
- 624 × 159 at 1366 × 625;
- 546 × 131 at 1024 × 768;
- 589 × 138 at 768 × 1024.

That is Iris's metric (`direction-iris.md`, "Size"): the canvas's ink, darker than luminance 110
and at least 30 levels from the same frame without the canvas, with the strake's box left out.

## The checks a visitor would notice

1. **The ship is bigger (Full, at rest, the default server).** The painted area by Iris's metric is
   at least:
   - 353,636 px² at 1440 × 900, 198,432 at 1366 × 625 and 143,052 at 1024 × 768 (2× today's);
   - 121,923 at 768 × 1024 (1.5×; Iris drew 1.65×);
   - 1.3× main's, by the same metric read on main in the same run, at 1280 × 800, 1440 × 790 and
     1536 × 730.

   At every pinned window from 768, the hull's ink lies wholly inside `[data-plan]` and the window.
   The settled model is no longer than the 2D drawing it lofted from (to 1 px). The loft pays back
   the turn's foreshortening, as `G_NARROW` already does on phones, and never zooms past it. A miss
   on the 2× floor reverts La (decision 7).
2. **The title block and the contact links don't move.**
   - At 1440 × 900, every box above the band (the bar, h1, role, lead and key plan with its notes)
     equals production's at 1440 × 899 to 0.5 px, and the band is 1408 × 439 at y 387 (1 px).
   - At every other `HEIGHTS` row, sky, band and foot are main's to 0.5 px.
   - From 1024, the name, role, bio, five notes and the key plan's five links are in the first
     window.
   - Every contact link is in the window at all 25 rows (B1.1). The slack is recorded at
     1440 × 900, 1366 × 625, 1024 × 768 and 768 × 1024 (31.8, 26.9, 17 and 589.7 px on main).
3. **The band has three forms from 1024.** Each is set by the band's own aspect, r = the width over
   the height of `[data-plan]`'s box:
   - **wide** when r < 17/5;
   - **column** when r ≥ 23/5;
   - **split** in between.

   Probe reads the form from `--band-form` (`wide`, `column` or `split`) on the band. Forge and
   Probe agree in `interface.md` which element carries it. The forms at the pinned windows are in
   the table below.
   - The band's words keep their words, sizes and colours: the caption, the newest face, the week
     key and "Keel: his rules".
   - Each word lies wholly inside the band and the window, clear of the hull's ink, the numbers and
     the other words by Ha's rules. That holds with each of the 22 seats as the newest, live with
     the pencil, at the widest clock ("08:08"), and in both schemes.
   - The words keep their reading order, stay in the accessibility tree, and stay outside
     aria-hidden. B2.3's Tab order is unchanged.
4. **Without the 3D the sheet is the same ship.** This covers Off, no WebGL, forced colours and
   scripts off, and it is also Full's first frame:
   - the 2D drawing shows the whole hull inside the band, at least as long as Full's settled hull at
     that window (Iris drew 1.37× at 1440 × 900);
   - every plank keeps its number at today's 13 px, clear by Ha's rules;
   - the station figures and the DWL label leave the band from 768, as every frame of the canvas
     shows, and the grid stays;
   - Full's frame 1 registers on the 2D within B3.1's bounds, the loft keeps its 2.4 s clock, and
     at rest nothing moves (B3.16).
5. **The faces still work.** At 1440 × 900, 1366 × 625, 1024 × 768 and 768 × 1024, every face opens
   by a press, `/#N` and the door, then steps, walks and puts back as Hb1, Hb2 and Hc made it.
   - The open face lies wholly in the window, in its form's place.
   - Opening moves nothing (X4), and the unloft lands where the face lies.
   - The closed face drops its strake (Iris's call 6), since the plank on the hull now shows its
     own shape.
6. **The newest plank says when it was laid (the rider).** Its face, in every form and in the
   strip below 1024, gives the merge time:
   - Where it comes from: the sprint's `merge.json`. Failing that, the feed's `last.mergedAt` when
     `last` names that sprint, the rule E10 uses for the wash.
   - With neither, it says nothing about when, and shows no placeholder.
   - How it reads: in the form older planks' faces already use ("Laid 20 Dec, 17:19 UTC" from
     1024, ", 20 Dec" in the strip), and it fits at the widest clock.
   - B4.20 holds: down `/` still equals the default server's.
7. **`/trials` tells the truth about the new layout.**
   - **Fit 1's query** opens to every height from 1280. The trap: `(width >= 80rem)` already opens
     seven rules in `app/globals.css`, and `lineOf` fails the build unless a fit's query opens
     once. So it is written as `screen and (width >= 80rem)`, which opens nowhere today, with E8's
     print check kept.
   - **Fit 1's words** (Iris may amend them, `words.md` is hers):
     - stamp: "His systems take two columns beside his name, so the drawing below takes the room.";
     - where: "From 1280 px wide, at every height since sprint 124.";
     - said: "Found a fit from sprint 43: his systems take two columns beside his name, so the
       drawing below takes the room.".
   - **Fit 1's stamp** stays sprint 43, PR 102. Wa wrote the fit, and the where line says when it
     widened.
   - **Probe's oracle changes with it:** row 1 in `e2e/trials-fits.ts` (query, where, said and
     `covers`, recounted on the new sweep) and `placementAt` in `e2e/notes.ts` (width ≥ 1280).
   - **The steps** (settlement 3): the `HEIGHTS` row is re-read, the sweep re-run, and T16 is
     green.

## The band at each pinned window from 768

Each box is `[data-plan]`, width × height. All but 1440 × 900 hold to 0.5 px. The forms were
computed by `forms.py` (in my scratchpad, 21 Dec). The reserves are the band less Iris's painted
hull at the three windows she drew:
- wide: 204 × 104;
- column: 485 × 10.7;
- split: 234 × 48.3.

The hull's aspect is 3.59.

| Window | Band | r | Form | Close call |
|---|---|---|---|---|
| 1920 × 1080 | 1888 × 618.6 | 3.05 | wide | |
| 1920 × 950 | 1888 × 488.6 | 3.86 | split | |
| 1536 × 730 | 1504 × 321.3 | 4.68 | column | split is 0 to 8% larger |
| 1536 × 715 | 1504 × 310.9 | 4.84 | column | |
| 1512 × 865 | 1480 × 414.3 | 3.57 | split | |
| 1470 × 840 | 1438 × 397.1 | 3.62 | split | |
| 1440 × 900 | **1408 × 439**, from 309 | 3.21 | wide | split 5 to 15% larger |
| 1440 × 790 | 1408 × 362.6 | 3.88 | split | |
| 1440 × 700 | 1408 × 300.6 | 4.68 | column | split 4% larger |
| 1366 × 625 | 1334 × 249.7 | 5.34 | column | |
| 1366 × 595 | 1334 × 223.4 | 5.97 | column | |
| 1280 × 800 | 1248 × 371.4 | 3.36 | wide | split 2 to 11% larger |
| 1280 × 720 | 1248 × 303 | 4.12 | split | |
| 1280 × 680 | 1248 × 268.4 | 4.65 | column | split 7 to 16% larger |
| 1180 × 740 | 1148 × 282.8 | 4.06 | split | |
| 1024 × 768 | 992 × 241.3 | 4.11 | split | |
| 1024 × 640 | 992 × 258 | 3.84 | split | |
| 792 × 575, 768 × 1024 | as main | | one column | |

Below 1024 the band holds the drawing alone, and its words stay in the strip, as today.

**The order is Iris's scores, not the largest hull:**
- wide 9.1, column 8.9, split 8.75;
- the largest hull alone would put 1440 × 900 in split.

At her first look Iris may move a threshold where the table marks a close call. A move must keep
1440 × 900 wide, 1366 × 625 column, 1024 × 768 split, and check 1's floors.

**Where I measured:**
- **Iris's frames,** read with a pixel script over the sheet's rules:
  - `full-n-1440-rest.webp`: the band between the rules at y 387 and 825, against production's 517
    and 825;
  - `full-n-1366-rest.webp`: 311 to 560, as production;
  - `full-n-1024-rest.webp`: 457 to 698, as production;
  - `full-n-768-rest.webp`: from 446, as production.
- **Production,** read on 21 Dec with WebGL and `/api/crew` refused:
  - at 1440 × 899 the band is 1408 × 438 at y 387.1, the sky 315.1, the foot 57.9 and the links'
    foot 867.2;
  - every `HEIGHTS` row it shares equals `HEIGHTS`;
  - fit 1 matches every pinned row from 1280 except 1440 × 900.

## Settled here

1. **The frame's rule: the whole hull, unchanged phones.** From 768, La's frame is the whole hull
   in the 2D and the chunk alike: at rest, live, with the feed down, and for an original seat. No
   seat can fall outside it, so La writes no frame function. Below 768 La changes nothing.

   I've decided against both a crop and a taller whole hull here:
   - The room under the links is 14.1 px at 390 × 664 and 9.5 px at 320 × 568. A whole hull in
     that room gains at most about 1.2× in area, which a returning visitor won't notice and which
     is under the milestone's 1.5×.
   - Iris pays for the phone's height by dropping the station figures and the led-out tier. E1
     pins both at all 22 seats, and W9 and S5 pin the band and the strip, so La would rewrite them
     and Lb would rewrite them again.
   - La's roadmap line already says "from 768". Lb gives phones their change once: the crop if
     Probe's cold read passes (its contract's first step), else the whole hull at 1.5× its height
     in the band's own scroller.
2. **No scroller, so "sideways" holds.** La adds no scroller, and the band is never wider than the
   window. The sweep's `sideways` and the 320 px gate hold unedited at all 13,029 windows, and B2.3
   gains no Tab stop.

   Lb settles the band's scroller with Lens, by the plan's rule: the page never scrolls sideways,
   and a drawing's own scroller is WCAG 1.4.10's two-dimensional exception, reachable by keyboard,
   with no Tab stop on the planks. Lb also counts whether Chromium makes the scroller a Tab stop by
   itself.
3. **`HEIGHTS` and the sweep are steps in La.**
   - After Forge's last product commit, Probe re-reads `HEIGHTS` with W11's reader. Only the
     1440 × 900 row should move, to about `[1440, 900, 315.1, 439, 57.9]`. He records the commit
     and the reason in its comment, as sprints 96, 97 and 101 did.
   - Then he runs `pnpm build && node .crew/sprint/63/trials-sweep.mjs` and commits
     `lib/trials-sweep.json`. The links' freeboard should hold, because the band absorbs the sky
     (31.8 px at both 1440 × 899 and 900). If the file doesn't change, `decisions.md` says so.
   - The cost later: Lb moves the phone rows and repeats both steps. Lc and Ld move no box, so
     their contracts say "no row moves", and W11 proves it.
4. **W9 and E22 wait for Lb.**
   - La keeps the whole hull in view, so W9's clause ("inside `[data-plan]`'s box and the viewport,
     clipped by no overflow") and E22's three named planks run unedited. A red in either is La's
     defect.
   - The exception is W9's host clause E2, which pins `[data-ship-key]`'s column at x 41 at
     1440 × 900, 1366 × 625 and 1024 × 768. La rewrites it: the same words and sizes, each part
     placed by its form (check 3).
5. **Makers: not yet.** They are Lb's. The rule is written once here, so Lb's contract and Probe's
   oracle start from the same words:
   - The mark is the plank's Drawn list from `signatures()` (`components/revisions.tsx`): every
     name, in Drawn's order, joined by ", " (`109 Forge, Pixel`).
   - A led-out number, an original plank, or a plank with no Drawn carries none.
   - The pencil carries the feed's names so far, or none.
   - Marks appear from 768 only, and no word is added beyond the names.

## Budgets

- **Script:** 0 B on `/` outside the chunk (B2.10).
- **The chunk:** at most +0.5 KB gzip (G7's pin re-recorded) for the loft's growth and the canvas
  clipped to the band. This comes from the milestone's 6 KB, so Ld's suggested share becomes
  1.5 KB.
- **The canvas:** its buffer is no larger than `[data-plan]`'s box at today's DPR cap, never the
  drawing's box (Iris: 2.6 Mpx unclipped). E21 runs unedited.
- **`/`'s HTML:** at most +0.3 KB by E23's gzip, for the rider and the forms' hooks. E23 is
  re-recorded with the reason if the HTML grows. This sits outside the makers' 2 KB.
- **Paint and input:** CLS 0 and the LCP element still text. INP is at most 200 ms on the slow
  profile, with a visible answer within 100 ms of a press, and at most 8 draws a frame.
- **Reported, not gated:** frame time during the loft at 4× CPU at 1440 × 900, against main's (Lc
  names the fps check).
- **The contact links:** in the window at every pinned window (check 2).

## Method

1. Probe runs the contract mutant (in parallel with this contract). The reds go below.
2. Iris draws the open face in each form, and reads the forms at 1280 × 800, 1440 × 790 and
   1536 × 730. Her canvas drew none of these.
3. Forge builds.
4. Probe takes settlement 3's steps.
5. I do the cold read on the PR's preview.

**Cut order, if the sprint runs long:** first 768 to 1023 keeps main's drawing, and check 1's 768
floor goes with it; then the rider. The three forms and check 1's 2× floors are the sprint.

**Stop rule:** La reverts unless my cold read on the preview names the role and employer within
2 s, and says within 5 s that the ship is built by AI agents. It reads 1440 × 900 and 390 × 664
in Full, on fresh contexts, by sprint 119's method (`.crew/sprint/119/cold-read.md`). A miss on
check 1's 2× floors in CI also reverts La.

## Kept checks, for Lens (the mutant's reds refine this)

- **Unedited:**
  - Every phone check: E1, S5, F3 to F5, W8, W10, W12, and the phone rows of `HEIGHTS`.
  - W9's own clause and E22.
  - B1.1, B2.3, B2.9, B2.10, B3.1, B3.16, B4.20 and E21.
  - S4 and `newest-clear`: Forge re-solves the positions, and their assertions don't change.
  - X1 to X7 and the Q-series.
  - K1 and K2: the foot holds.
  - The `/crew` and `/log` ship specs, as guards that the change is `/`'s only.
- **Rewritten with their strength:**
  - `HEIGHTS`'s 1440 × 900 row and W9's E2 clause.
  - `e2e/trials-fits.ts` row 1, `placementAt` in `e2e/notes.ts`, and wherever W1, W13 and P3 quote
    fit 1's range.
  - G7's and E23's pins, if they grow.
- - **M3's print case** (`plan-replay.spec.ts`), Atlas's call: print keeps the full key plan, because
  fit 1 is `screen and` (`lineOf` needs a query that opens once), so on paper the band stays 1408 ×
  309 at y 445 in the split form, the drawing 1798 px wide, where the screen's is 1408 × 439 in the
  wide form, 2109 px. The screen's settled drawing is another scale, and the shot read 601 against
  600 only because both clip at the window's foot.
  - Print is now read against its own unmarked drawing: the same printed page with the marking
    toggle unset (`--marked: initial`).
  - It is held to the same rule as Off and reduced motion: no more than 1% of covered pixels 8
    levels off outside the replayed seats, a mark inside each, and no copper added.
  - Until La, print's hull was read against Off's marked hull, inside the planks.
  - It passes on `6dcc3d9`, with 0 of 718,751 px off outside and all 22 seats marked.

**Retired with a reason:**
  - S3's `[data-face-strake]` clause: the closed face drops its strake (Iris's call 6).
  - Any clause that pins the station figures or the DWL label from 768: the canvas drops them for
    the hull's room.

## Reds from the contract mutant

Probe's bare mutant (`mutant.md`) turned 35 kept tests red. On the build, they were swept twice:
- At `d60d093`, after the contract had settled four of the mutant's questions.
- At the sprint head `6dcc3d9`, with Pixel's three fixes: 44 spec files, 282 tests, 270 green in
  1.0 h on 3 workers.
- At `558c121`, with forge-2's and Pixel-2's fix round: 46 files, 292 tests, 290 green in 1.3 h.
- At `0becd0d` (decision 9) with this branch merged in: the same 292 tests, all green in 1.1 h on
  3 workers.

Each kept clause the build changes is below with its reason. They are rewritten at the same
strength on `probe/124-checks`, and the new checks are FS1 to FS7 in `e2e/full-size.spec.ts`.

**Rewritten, by cause:**

The band's box, the title block and the heights:
- **`HEIGHTS`'s 1440 × 900 row** (`e2e/first-screen.ts`, read by W11) goes from 445.1, 309 to
  315.2, 438.9. Fit 1 opens at 1440 × 900, so the band takes the sky (check 2). It was re-read by
  W11 on `d60d093`, the foot holding at 57.9, and every other row holds.
- **F7** (`phone-ship.spec.ts`): its sha256 of `e2e/first-screen.ts` is re-pinned to the file as La
  leaves it. Fa's contract kept the file unedited, and La's edits its `HEIGHTS` row by design.
- **W2 and E5** (`window.spec.ts`): the key plan's and `[data-plan]`'s boxes at 1440 × 900 are
  re-read, as are E5's notes, now in the rows, and the band. FS2 holds them to 1440 × 899's own
  boxes. The contact links and every row below the band hold.
- **W5**: its 1440 × 900 boxes are W2's, so they follow W2.
- **J4** (`home-notes.spec.ts`): `[data-plan]`'s top at 1440 × 900 is re-pinned to 387.19 from
  511.52. The band rises 124.3 px by design. The 8 px bound holds.

The band forms and their words:
- **S1 and S2** (`home-plank.spec.ts`, through `e2e/face.ts`): "· signed by his AI crew" is hidden in
  the column form, and the split form keeps the flat form over the settled model. Both are Iris's
  calls (`direction.md`, `interface.md`).
- **S4** (`newest-clear.spec.ts`, `home-plank-pencil.spec.ts`): the same split rule, for its "shown
  form" clause only. Its clearances run unedited.
- **E2, in W9's host test** (`phone-window.spec.ts`): the caption's title and sentence start at
  x 41 in the wide form, as before, and on the week key's column in the column and split forms.
  "Keel: his rules" hangs under the keel in every form, so it leaves the column read. FS3 holds its
  place.
- **F5** (`phone-ship.spec.ts`): the caption's line count is 1, 2 and 5 at 1440 × 900, 1366 × 625
  and 1024 × 768, re-read, where it was 4, 3 and 4. The form sets the caption's measure.

The scale, the canvas and the loft:
- **B3.16's E6 scale** (`motion.spec.ts`): the drawing's scale follows its form's rule on
  `[data-plan]`'s box (wide, split, column), with pins of 1.498, 1.074 and 0.946 (was 1.237, 0.935
  and 0.77). It is held within the same 0.005.
- **B3.1, W4 and W5's canvas box** (`model-landing.spec.ts`, `window.spec.ts`):
  - From 768 the canvas is held to `[data-plan]`'s box by Pixel's band rule (`e2e/model.ts`
    `bandedBreaks`): inside the band, a whole number of CSS px from the drawing's corner, its
    corner up to n px inside the band's (n = 1 at DPR 1 and 2), and its CSS size whole and up to
    2n px under it.
  - It used to equal the drawing's box. This budget forbids that: "never the drawing's box".
  - The whole buffer and buffer = CSS × ratio still hold, and phones are unchanged.
- **B3.2** (`model-loft.spec.ts`): from 768 the framed width is within 2% of frame 1's
  (`WIDE_HOLD`, so the settled model is as long as its drawing). Before La it was the height's
  (1 + 0.1 e) law. The phone's law is unchanged.
- **Wa** (`window.spec.ts`): the pencil number's chip is read once the week's replay ends
  (`restPlayed`). At settled + 300 ms it caught the replay's cleared chip, and main failed the same
  way (Pixel's read).

Fit 1, the trials and the Tab order:
- **J1, J5 and J6, through `placementAt`** (`e2e/notes.ts`): the notes stand in the rows from 1280
  at every height.
  - J5's Tab order at 1440 × 900 is read as at 1366 × 625, each note right after its system.
  - J1 and J6 read the short names at 1024 × 768, the one window from 1024 still under the lead.
    They used to read them at 1440 × 900.
- **T19, T20 and T21** (`e2e/trials-fits.ts`, `trials-chart.spec.ts`):
  - Row 1 takes check 7's query, stamp, where and said, and row 2 Forge's new fit 2 words. Both
    `covers` are recounted on the sweep `c440053`.
  - /trials's own window, 1440 × 900, is now in fit 1, so its stamps, count line and arrival read the
    oracle's `fitsAt`. The drag's settle names fit 2 alone.
- **B4.24 and B4.49** (`live-layer.spec.ts`, `crew-replay-home.spec.ts`): at 1440 × 900 each key
  plan link is followed by its note's `#decisions` link (fit 1's rows, as production's 1440 × 899).

Pins:
- **G7, E23 and B4.23** (`ship-moment.spec.ts`, `live-layer.spec.ts`):
  - E23's early-site base is re-recorded to 35,837 B. That is +210 B over main's 35,627, within
    the 0.3 KB.
  - The chunk's base is main's 189,585 B, and La's share is the chunk as built, taken into every
    older clause.
    - On `6dcc3d9` it was 190,197 B (+612, Atlas's pin).
    - After the fix round, from `2540083`, it is 190,302 B (+717), re-read by G7 on `558c121` and
      read the same on `0becd0d`.
  - The +717 is 205 B over this contract's +0.5 KB.

The fix round's rewrites (`558c121` and `0becd0d`):
- **E6, in B3.16** (`motion.spec.ts`): split's scale follows its new rule. That is the least of:
  - the width's term;
  - the height less the keel's room R and 25.5 px;
  - since decision 9, the five chords of the lens's rise.

  Wide's height term keeps 27.25 px. The pins are 0.9339 at 1024 × 768, and now 1.9004 at
  1920 × 950, 1.4285 at 1440 × 790 and 1.2018 at 1280 × 720.
- **V5** (`pen-live.spec.ts`): the oracle reads the band's form, since the column hides "signed by
  his AI crew".
- **B3.8** (`model-teardown.spec.ts`): from 768 the canvas is held to the band by Pixel's rule, as
  in B3.1, W4 and W5.
  - The rule now reads the part of the band the drawing covers. At every pinned window that is the
    band itself.
  - B3.8 resizes / to bands taller than the drawing (1440 to 1100, 1024, 1280, 1366), where the
    canvas rightly stops at the drawing's own edge.
- **S4, through `e2e/face.ts`**: the face's ink counts painted glyphs only (Atlas's call). The
  characters a line's own ellipsis hides aren't painted, so each hidden run keeps just the
  ellipsis's place.
- **FS3's caption guards** (Iris's, through Atlas), new, at every column window:
  - The windows are 1536 × 730, 1536 × 715, 1440 × 700, 1366 × 625, 1366 × 595 and 1280 × 680,
    in Off and in Calm.
  - It reads the caption as served and with its since sentence at its widest: the widest date and
    count, measured in its own font, "Since 10 May it has replaced 10 of the 22.".
  - The caption keeps two lines.
  - Its second line's glyphs end 10 px or more clear of the band's right rule. They read 11 at the
    widest.
  - Its painted foot stands 12 px or more over the face's painted top, on the glyphs, since the
    face's box carries its top padding. It reads 12 to 21.
  - It went red on `6dcc3d9`, with three lines and the foot 1 to −4 px off the face.
  - Iris's 8 px aim for the column's other gaps waits for Lb's re-laid column.
- **The trials sweep**, re-run on `558c121`: the freeboards don't move at any of the 13,106
  windows (748 sink, none sideways). Only the file's commit stamp would change, so
  `lib/trials-sweep.json` and T19 to T21's covers stand. T4 holds it current on `0becd0d`.
- **FS1's floors on `0becd0d`:** the painted area is 202,960 px² at 1366 × 625 (2.3% over
  198,432) and 145,160 at 1024 × 768 (1.5% over 143,052).
  - Each settled hull is as long as its sheet's, to the pixel.

- **M3's print case** (`plan-replay.spec.ts`), Atlas's call: print keeps the full key plan, because
  fit 1 is `screen and` (`lineOf` needs a query that opens once), so on paper the band stays 1408 ×
  309 at y 445 in the split form, the drawing 1798 px wide, where the screen's is 1408 × 439 in the
  wide form, 2109 px. The screen's settled drawing is another scale, and the shot read 601 against
  600 only because both clip at the window's foot.
  - Print is now read against its own unmarked drawing: the same printed page with the marking
    toggle unset (`--marked: initial`).
  - It is held to the same rule as Off and reduced motion: no more than 1% of covered pixels 8
    levels off outside the replayed seats, a mark inside each, and no copper added.
  - Until La, print's hull was read against Off's marked hull, inside the planks.
  - It passes on `6dcc3d9`, with 0 of 718,751 px off outside and all 22 seats marked.

**Retired with a reason:**
- **B1.4's "DWL and stations 0, 5 and 10" from 768:** the figures leave the band (check 4). FS4
  holds that none shows there, and below 768 the clause stands.
- **S3's strake clause:** it needed no edit. The strake is `visibility: hidden` in the DOM, and
  S3 passes on the build. FS5 reads it hidden.

**Red on `6dcc3d9`, since fixed:**
- B4.36 and B4.37 on `/crew`: Pixel-2's `/crew` scale fix.
- I4, S4, and FS3's keel words and caption: forge-2's round.

All are green on `558c121` and `0becd0d`.

## Out of scope

- **Phones (below 768):** any change. The crop, the frame function, the band's scroller and the
  walk's pan are Lb's, with the makers, the 16 px numbers, the faces rider and the live door.
- **Other sprints:** the light (Lc), and the move in with its first frame at today's scale (Ld).
- **Untouched:** owner paths, `content/`, `/read`, `/log`, `/crew` and `/work`, and "His rules,
  opened".
