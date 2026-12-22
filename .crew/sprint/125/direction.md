# Sprint 125 direction (Iris): the makers on the planks (Lb, first half)

Forge builds from this; Probe checks against it. The frames are in `design/` (`frames.json`). They
are the real page (a build of `8d35050`) with the numbers set at 16 px by CSS, the chunk solving
its places for those spans, and each mark placed as this direction says. The fit counts below come
from the same reads. Forge's build replaces my numbers.

## 1. The line: `117 Quill`

**Each plank's lettering is one line: its number, then its mark.**
- **The number:** 16 px, Sofia Sans 600 with tabular figures. Its ink, chip and box rules are
  today's.
- **The mark:** the plank's Drawn list from `signatures()`, every name in Drawn's order, joined by
  ", ", in mixed case as the record writes it.
  - 13 px (`--step-sm`), weight 400, no tracking. That is the face's own names' type
    ("Drawn **Forge, Pixel**"), so a visitor who reads the face learns what the marks mean.
  - **Ink:** the number's computed colour, inherited. So the dark scheme's wash-0 rule, the open
    seat's `--open-ink` and forced colours reach the mark as they reach its number.
  - No graphite and no opacity. The canvas's 12 px at 72% is retired: 12 px is no token, and
    opacity costs 13 px text its contrast.
- **The joint:**
  - The mark sits on the number's baseline, 5 px from the number's box to its own box (an ink gap
    of 4 to 7 px).
  - It is one line, `white-space: nowrap`, and never wraps.
  - Its descenders (Forge's g, Quill's Q) hang under the baseline. That is why the line, not the
    number, is centred (next).

**The line is what gets placed.** Its ink runs from the figures' top to the names' lowest
descender, and it is centred between its plank's edges.
- **The 2D (the server):** centres the line on the number's own spot. The span's `translate: -50%`
  already centres whatever the span holds.
- **The 3D (the chunk's solve):** searches along the plank for the line's place, as it searches for
  a number's today.
- **Where no place holds the line,** the number is placed alone exactly as today.
- A number may move along its own plank to make room for its line. It never changes plank.

**The air (Ha's, for lettering inside a plank).** Each rule below is a check:
1. **2.5 px** from the mark's glyph ink to any drawn line, read by pixels as E1 reads its number
   (`e2e/ship.ts`, AIR). Every pixel within 2.5 px of the mark's ink is its own plank's face, on a
   shot with the lettering hidden. The lines include:
   - the plank's own edge (the 3D draws a grey card edge about 3 px inside each seam's ink, and Off
     rims a laid plank 2 px inside it);
   - seams, butts and the outline;
   - leaders, the tally's ticks, the hatch and the copper dot.
2. **4 px** from any other number's or mark's ink, and **8 px** where their ink rows overlap. That
   is the chunk's NUMBER_GAP, so "117 Quill 104" never reads as one line.
3. **4 px** from the band's words: the caption, either form of the face, the week key, "Keel: his
   rules" and an open face's note and strake. The closest I measured at any window was 22.8 px
   (110's mark under the split form's flat face, 1024 × 768 in Off), so the forms don't constrain
   it.
4. **Inside `[data-plan]` and the window.**

**In every band form the rule is the same.** The mark belongs to its plank, not to the band:
- In wide, column, split, and from 768 to 1023, only the hull's scale changes, so the forms differ
  only in how many planks hold their line.
- The 2D takes one mark tier per plank: the least scale from which its line fits by rule 1,
  measured against the **rimmed** plank. Its tiers are container queries, the way `plan-out-NN`
  works today.
  - This keeps pressing Off from changing which marks the sheet shows.
  - The first frame and the Off sheet also agree.
  - The cost is that no-WebGL shows fewer marks than its unrimmed planks could hold (the table).
- Below 768 nothing changes: the phone's drawing carries no mark.

## 2. What gives way

These rules are written so a test can read them:
1. **A line that can't stand anywhere in its plank by the air above loses its mark whole.** Its
   number stands alone by today's rules.
   - Never a first name only, initials, a cut word, an ellipsis, a smaller size or a led-out mark.
   - Partly painted names are a red.
2. **A led-out number carries no mark,** in the 2D and the 3D alike.
   - Each drawing leads out by its own geometry, as today, so the two sets differ.
   - At 1440 × 900 with 16 px numbers, the 2D leads out 108, and the settled 3D leads out 108,
     111, 115, 119 and 122.
   - The mark follows its number in whichever drawing shows.
3. **The plank the face shows carries no mark: its face is its signature.** At rest that is the
   newest, boxed; during a run, the pencil, in its dashed box.
   - The face already says Drawn, Checked and Tested beside it.
   - The box keeps its one job: tying that plank to its face.
   - This needs Atlas's yes (below).
4. **While a replay letters older planks, no mark shows.** That means the 2D's beats, and the 3D's
   `data-moment` while waiting or playing.
   - The marks come back when the moment ends, as the box does.
   - Otherwise a mark would sign a plank whose number has been swapped for its predecessor's.
5. **The number never gives way.** It shows by today's rules whatever its mark does.

**Measured fit** (light; dark at 1440 × 900 reads 14 in Full). Each cell is planks that show their
mark out of those that could carry one: in their plank, with a Drawn list, the face's plank
excluded.
- "Line" places the line by section 1.
- In brackets is the same mark hung at today's number place, unchanged.
- Full at rest was read as Calm settled.
- The 2D counts take 16 px numbers on today's 13 px tiers, so Forge's re-cut tiers may lead out one
  or two more.

| Window | Form | Full at rest | Off (rimmed 2D) | No WebGL (unrimmed 2D) |
|---|---|---|---|---|
| 1920 × 1080 | wide | 16/17 (15) | 18/21 (17) | 19/21 (19) |
| **1440 × 900** | wide | **13/16 (9)** | **14/20 (10)** | **19/20 (16)** |
| 1280 × 800 | wide | 8/16 (9) | 2/20 (9) | 18/20 (16) |
| 1440 × 790 | split | 12/16 (9) | 11/20 (10) | 18/20 (16) |
| 1536 × 730 | column | 8/16 (9) | 2/20 (3) | 18/20 (16) |
| 1366 × 625 | column | 3/15 (2) | 1/20 (0) | 10/20 (10) |
| 1024 × 768 | split | 1/14 (0) | 1/19 (0) | 4/19 (8) |
| 1023 × 768 | below 1024 | 6/16 (4) | 1/20 (1) | not read |
| 900 × 700 | below 1024 | 1/15 (1) | 1/20 (1) | not read |
| 768 × 1024 | below 1024 | 0/14 (0) | 0/18 (0) | not read |

**The contract's floor at 1440 × 900 (half) is reachable only with the line placed as one.**
- Placed that way: 13 of 16 in Full and 14 of 20 on the rimmed Off sheet.
- Hung at today's number place, the counts are 9 of 16 (one plank over half) and 10 of 20 (under
  half).
- At 1280 × 800 and 1536 × 730 a real solver should reach the better of the two figures in a cell,
  since the line read also demands 2.5 px round the number, where the chunk keeps 1.7.

**Why the small forms sign almost nothing.** In the 3D at 1024 × 768 and 1366 × 625, a plank's face
is about 15 px between its card edges, and a 16 px number's 11 px of figures with its air fills it.
- Production's 13 px numbers lead out the same 7 planks at 1024 and leave no more room (11 px caps
  tried: 0 of 15).
- Only a larger hull signs planks there. That is the decision below.

## 3. The 3D: the mark rides as its number does

- **The mark lives in the number's own element,** so the chunk's `--ghost-x`/`--ghost-y` carry it.
  No new rider.
- **Frame 1 is the 2D's line,** so B3.1's registration holds.
- **The chunk decides each mark once, when it solves the settled places** (the loft's first frame),
  and again on a refit.
  - **A mark only the 2D shows** fades out (opacity) over the loft's first 300 ms.
  - **A mark only the 3D shows** fades in over its last 300 ms.
  - Its number rides as every number does. Any change in the span's box when a mark goes is
    absorbed into the ride: no frame-to-frame step of a number's figures exceeds the ride's own by
    more than 1 px.
  - **Calm:** the marks take the settled set with the model's cross-fade.
  - **Reduced motion and a resize:** a cut.
- **The live label's leader** keeps off each line, mark included, as it keeps off numbers today. It
  never removes a mark.

**Structure (Forge's call; my recommendation).** Keep the span's own text the bare number.
`readGhost` and `pencilLabel` key on `span.textContent` (`lib/model/ghost.ts`). So do
`pen-live.ts`, `crew.ts`, and the suite's readers of `.plan-plank`.
- A `data-drawn` attribute on the wide drawing's number spans, painted by `::after { content:
  attr(data-drawn) }`, keeps every reader and puts the names in the server's HTML.
  - `::after` is free on `.plan-plank`. `::before` is the 2D replay's.
  - The drawing is `aria-hidden`, so the accessibility tree doesn't change (check 5).
  - It costs about 22 short attributes, well inside the 2 KB.
- Hiding a mark is `display: none` on the `::after`. The span then shrinks to its number, and its
  translate centres the number on its spot, as today.

## 4. The live door: the door side changes

**Today, from 1024 during a run,** the door to the newest merged face lies over the pencil's
number (`.sheet > .open-faces > .face-door`). A click on "125" opens 124, and a hover flips the
pencil's number to 124. That is the misreading my sprint 119 review named.

**The change:** while the closed face is the pencil's (`[data-plank-face="live"]`), the desk door
takes no pointer.
- No `pointer-events`, no hover box and no pointer cursor over the pencil's number.
- A click at that number's centre opens nothing.
- **It stays the keyboard's door.** Focused, it already shows its own number on the film inside its
  ring, so what a keyboard visitor reads is what Enter opens. Its name stays "Open N".
- **Below 1024 nothing changes:** the strip's cue already says "Open 124".
- If the 3D shows a pointer cursor over the pencil plank, it shouldn't: a press there opens nothing.

**Why not the pencil side.** A press that opened the pencil's own face would need a new kind of
face: no record, no "went wrong", no `/log/N`, a hatched unloft, and a walk step into it. That is a
milestone's moment, not a rider. The pencil's live words are already the closed face.

## 5. The strake number's fade (La's decision 8): four terms kept, three amendments

1. **It stays 13 px 600, though the hull's numbers go to 16.**
   - The strake is a detail drawn at about two thirds of the hull's scale (0.66 wide, 0.87 column,
     0.69 split), and its lettering steps down with it.
   - The face's own number names the plank at its largest.
   - At 16 px its led-out threshold (17 px deep) would have to be re-laid at every seat.
   - It carries no mark: the open face's words say Drawn.
2. **It rides the unloft's one reversible clock** (my sprint 121 lesson).
   - A put-back during its fade-in turns it round from the opacity it has, never snapping to full
     first.
   - A press during the put-back's fade turns it back in.
   - Reduced motion cuts it with the words.
3. **Its ink is `--foreground` on the film in both schemes,** and CanvasText in forced colours.

**The proof grows by one frame.** At the put-back's 114 ms the number has no ink while the note's
words still show. This joins decision 8's frame at the press, which shows no number while the note
is at 0.

## Decisions for Atlas

1. **The face's plank carries no mark (2.3).** Check 2 says every in-plank number with a Drawn list
   shows its mark. La's settlement 5 already allows the pencil "none". I'd extend that to the
   newest at rest, since its face, right above it, is its full signature.
   - If not, the box must be drawn round the number alone and the mark set outside it. The outline
     on the span would otherwise box the whole line.
2. **The outcome's reach.**
   - The rule signs planks in the wide hull: 13 of 16 at 1440 × 900 and 16 of 17 at 1920 × 1080.
   - It signs almost none at 1366 × 625 (3) and 1024 × 768 (1), and 0 to 6 from 768 to 1023.
   - "From 768 … reads who built the ship" holds at 1440 × 900, 1440 × 790 and 1920 × 1080, and
     on about half the planks at 1280 × 800 and 1536 × 730.
   - Below that the face's signature carries it, as today.
   - Quill's cold read at 1024 × 768 will find one mark (123's).
   - My recommendation: keep the rule, which passes the floor, and let the PR and `ROADMAP.md` say
     where planks are signed. More hull at the column and split forms is Lb2's re-laid column or
     Ld's move in, not a looser air.

## What I couldn't verify

- **The build.** These are injected reads over a build of `8d35050`: the line placement is
  simulated by a search on pixels, not Forge's solver.
- **Live, and the pencil's tally and label against marks.** The live fixture wasn't read.
- **Calm's cross-fade and the loft's fades.** No frames were read.
- **Dark Off, forced colours and print.**
- **CI's renderer.** The reads are this container's headless shell, grayscale text, DPR 1.

## Amended after my early look at c721a3b (Forge's build, 1440 × 900)

**What I read:**
- Full signs 8 of 16 planks: six Pixel, plus 117 Quill and 123 Iris, Quill.
- Off signs 10 of 20: eight Pixel, plus 110 and 123 Iris, Quill.
- Every name with a descender drops: Forge (g), "Forge, Pixel" (the comma) and Quill (Q's tail).
- Forge drew 9 of the 22 planks and is named on none, so the hull reads as Pixel's ship.
- On the unrimmed sheet, 117 stands bare in a 29 px lift beside "114 Pixel".

The floor holds at exactly half. The selection is biased by letterforms, which breaks principle 3
(show the crew honestly), so two rules change. The bulk's air does not.

1. **Descenders get 1 row.**
   - The figures and the names' bulk (all ink at or above the baseline) keep 3 face rows from the
     plank's edge line: the 2D's seam or rim, the 3D's card edge.
   - Ink below the baseline (g, Q's tail, the comma) keeps 1 full face row from that line's ink and
     never touches it.
   - The line is centred on its figures and bulk, as a number is today. The 1 px rise for hung
     names goes.
   - For Probe: rows below the number's baseline (a zero-size inline-block probe in the span) need
     1 px, and rows at or above it need 2.5 px read by pixel centres. That is 3 rows, as E1 reads.
2. **The 2D has two tiers per plank.** This supersedes "measured against the rimmed plank" in
   section 1.
   - One tier is measured against the unrimmed plank. It governs the first frame, no WebGL and
     scripts off.
   - The other is measured against the rim, and hides a mark only while the sheet is rimmed
     (`--marked` on).
   - Pressing Off may sign fewer planks than the first frame. Pressing Off already swaps the 3D's
     set for the 2D's.

**My review's bar at 1440 × 900:**
- Full and the rimmed Off sheet each sign at least two thirds of their markable planks (11 of 16,
  14 of 20). Half leaves no room for the next merge, when 124 loses its box and 125 takes a seat.
- Every maker of a markable plank in view is named on at least one plank, in Full and in Off.

**Second look, at Forge's build of 64da488 plus its tier lists: accepted.**

At 1440 × 900, light:
- **Full:** 11 of 16 (Pixel 7, Quill 3, Iris 2, Forge 2).
- **Rimmed Off:** 16 of 20.
- **WebGL refused:** 18 of 20.
- Every maker of a markable plank is named in each, by Forge's counts. I read Full and rimmed Off
  myself: 109 and 106 sign Forge in Full; 118, 109, 106 and 120 in Off.

Two known compromises, kept:
- **At 1280 × 800 in Full, 6 of 16 sign, and Forge is on none.** That's geometry, not letterforms.
  - Only the upper lifts hold a line at that scale, and Pixel's 103 and 113, with no descender,
    are bare too.
  - The face still names the newest's makers. Air isn't loosened for it (decision 3).
- **In the rimmed state, the rim lands within about a pixel by where the svg falls.**
  - A whole lift's hung line has exactly its rows at the pinned windows.
  - Between them (s 1.467 to about 1.5), it can be a row short.
  - Two rows to spare would take rimmed Off at 1440 from 16 to 2 of 20 and bring the bias back. The
    pinned windows stay exact, which is where the checks read.
