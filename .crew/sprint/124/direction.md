# Sprint 124 direction (Iris): the open face in each band form (La)

This answers the contract's "Iris draws the open face's place first" and its five close calls. It
also answers Forge's question about the keel's words in the column form.

The canvas is unchanged (https://claude.ai/artifact/TozcqtCXF2Skogw2kszCEa). The boxes below were
measured on its frames (`.crew/sprint/123/design/full-n-{1440,1366,1024}-rest.webp` and
`full-n-1440-off.webp`). I mocked them over those frames with today's 117 and 115 records and every
seat's real strake from `lib/strake.ts`.

## The rule: opening swaps what each slot says, never where a slot is

- **The face** opens where the closed face stands: the full form over a settled model, the flat
  form on the 2D sheet. This is Hb, unchanged.
- **The caption and the week key** hide where they stand (`visibility`), as Hb hides the caption.
- **The strake and the note** take the room those two leave, plus sky the drawing never reaches.
- **The note stands on a fixed foot in every form.** Its height follows the sentence upward, so
  "‹ N−1" and "N+1 ›" never move under the pointer as you walk. Today they move with the
  sentence's line count.
- **The note's place is the same over the 2D and the 3D.** A landing on `/#N` shows the note over
  the first frame, so a note placed by the drawing would shift at the loft. The face's words
  already wait for the form, so their place may differ by drawing.
- **The strake lands at about two thirds of the hull's own scale or more:** 0.66 in wide, 0.87 in
  column and 0.69 in split. Hc's band was 0.7 to 1.15.
  - Lower reads as the plank shrinking away.
  - In my split mock, a strake at the column's top (0.55 px a unit) read as an empty input field.

## The note, in every form

- **"Went wrong" runs in.** It is set in 600 ink, then a space, then the sentence in 400 ink, at
  13/19 with `text-wrap: pretty`. The phone already sets it this way, and it saves the desk note's
  title line.
- **The clamp depends on the form:** 4 lines in wide, 2 in column and 5 in split.
  - The whole sentence stays in the text, as Lens asked on 26325a1.
  - Today's longest, 115's at 113 characters, fits in every form without clamping.
- **The links:** "Its record", "Put it back", "‹ N−1" and "N+1 ›", in DOM order, as today.
  - **Wide and column set them in one row,** 8 px under the sentence. The actions are 20 px apart,
    then a 24 px gap, then the steps 16 px apart: 232 px in all with three-digit numbers.
  - **Split sets them in two rows,** 12 px under the sentence, as Hb.
  - A face at either end of merge order keeps the missing step's slot empty, so its one step stays
    where it was.
- **With no "went wrong",** the note is the links alone, on the same foot.

## Wide: 1440 × 900 (band 16 to 1424, y 387 to 826)

| Part | Box | How it's set |
|---|---|---|
| The face | Number at x 41, top 428. Words x 104 to 644, y 428 to 490 in the full form, 428 to 466 in the flat | The closed face's place, as built |
| The strake's column | x 676 to 1096 (420 px), centre line y 428 | See below |
| The strake, 0.1 (longest) | x 676 to 1066, y 415 to 441 | 1.449 px a hull unit, so the longest is 390 px |
| The strake, 0.2 (deepest) | x 676 to 973, y 402 to 454 | |
| The note | x 1159 to 1399 (240 px), foot y 812, top at or below 704 (108 px at most) | The key's corner: right edge on the band's content edge, foot on the key's foot |

**How the strake's column is set:**
- Its left edge is the words' left plus the measure plus 32 px, Hc's strake gap.
- Its width is 0.35 × the settled hull's painted length.
- Its centre line is the band's top plus 0.122 × the hull's painted height.

**Clearances, over all 22 seats' strakes:**
- Each strake is at least 13 px from the band's top rule and from the settled sheer. The sheer is
  at y 500 at x 676 and y 458 at x 1078.
- The strake's number goes on its card at the deepest station. Where the strake is under 17 px deep
  there, it is led out 6 px to the right, as Hc set it, and ends by x 1094.
- The note is 52 px from the settled bow at y 704, where the bow's ink is at x 1107.
- It is 69 px from the 2D's underside in my Off frame, which passes x 1120 at y 700. That frame was
  drawn at full width, so a 2D no longer than the settled hull only adds air.

**Why the column scales with the hull:** a fixed 420 px column fails at 1280 × 800, the other wide
window.
- There the hull is 0.8 as long and its bow tip lies at about x 1000, so the 0.2 strake would cross
  the sheer.
- At 0.35 × the length (about 336 px), centred at 0.122 × the height, the reserve model leaves 8 to
  12 px.
- I'll read it on the build at 1280 × 800 and 1920 × 1080.

## Column: 1366 × 625 (band 16 to 1350, y 311 to 561)

| Part | Box | How it's set |
|---|---|---|
| The face | Number at x 885, top 386. Words x 943 to 1325, y 386 to 464 (four lines) | The closed face's place, as built |
| The strake's column | x 943 to 1325 (382 px), centre line y 350 | The caption's place: from the words' left to the band's content edge, centred midway between the band's top rule and the face's top |
| The strake, 0.1 | x 943 to 1295, y 338 to 362 | 1.308 px a hull unit, so the longest is 352 px |
| The strake, 0.2 | x 943 to 1211, y 327 to 373 | |
| The note | x 885 to 1325 (440 px), foot y 552, top at or below 482 (70 px at most) | The key's place: from the column's left to the band's content edge, its foot 9 px above the band's foot rule |

**Clearances:**
- The strake is at least 15 px from the band's top rule and from the face's goal.
- It is at least 60 px from the bow tip at x 880.
- The note's top is 18 px under the face's fourth line.

## Split: 1024 × 768 (band 16 to 1008, y 457 to 698)

| Part | Box | How it's set |
|---|---|---|
| The face | Flat form: number at x 41, y 468 to 494; lines x 90 to 690, y 466 to 498 | The closed face's place, as built (Hb) |
| The note | x 805 to 983 (178 px), foot y 636, top at or below 481 (155 px at most) | The caption's column, its foot 18 px above the deepest strake's top |
| The strake's column | x 715 to 983 (268 px), centre line y 670 | The key's place, widened left under the bow: a fixed 268 px, its right edge on the band's content edge, centred 28 px above the band's foot rule |
| The strake, 0.1 | x 715 to 953, y 662 to 678; its number led out at x 959 to 981 | 0.884 px a hull unit, so the longest is 238 px |
| The strake, 0.2 | x 715 to 896, y 654 to 686 | |

**Clearances:**
- The strake is at least 13 px from the band's foot rule.
- The bow's underside is at y 628 at x 718, so the strake is at least 26 px from the hull.
- The note is 15 px from the bow tip at (790, 487).

**Why not the column's top:** I mocked a landing there at 178 px wide, which is 0.55 px a unit
and 0.43 of the hull's scale.
- 117's strake read as an empty field 148 × 10 px beside its number: the sprint 118 trap.

**At the other split windows** (1920 × 950 down to 1024 × 640):
- The bow's underside recedes as the hull grows, so the fixed 268 px corner only gains air.
- The strake's scale against the hull falls to about 0.45 at 1440 × 790. I accept that.

## Below 1024

Unchanged. From 768 to 1023 the face opens in the strip's place under the band (Hb2). Below 768
nothing changes, as the contract says.

## The keel's words in the column form (Forge's question)

**Not a shelf.** Forge proposed running a graphite leader about 0.31 L (about 267 px) level, 6 px
under the keel. That would read as a second keel line, or as a ground line doubled under the hull.
In the 2D it would read as a waterline. A leader that long reads as part of the drawing, the trap
sprint 116 found (a 175 px leader read as a station line).

**Take the keel where it has risen instead:**
- The keel is the whole underside, so a leader may meet it anywhere along it, not only at its
  lowest point.
- Hang the words where the underside has risen at least 16 px in both drawings, from about 0.84 L.
- Drop a short vertical leader from the keel's ink straight above the words' left end. That is the
  same L as wide and split, moved forward.
- Keep KEEL_FOOT's 6 px from the foot, and stay 4 px or more clear of the forefoot in the 2D and
  the 3D.
- The words' box keeps one place across the loft. Only the leader's top follows whichever
  drawing shows, as the 3D's 40 px drop already makes it do.
- This applies in the column form only. Wide and split keep today's L under the lowest point.

**The 3D settling centred over the 2D (dx 0, dy 40)** doesn't change these boxes. A 2D no longer
than the settled hull stays further from the wide note and from the split column than my Off frame
did.

## Two things the build must carry

1. **The landing needs a box of its own.**
   - `lib/model/mount.ts` reads the landing from the closed face's strake
     (`:scope > [data-plan] > .face svg`), which La removes.
   - Give the chunk the column above in each form: its left edge is the column's left, its vertical
     middle is the centre line, and its width is the column less 30 px, so
     `scale = width / LONGEST`.
   - One empty box in the open faces' layer, placed per form by `--band-form`, would read the same
     way the svg did. The mechanism is Forge's to choose.
2. **The week key keeps one place per form in both drawings.**
   - My Off frame set it under the stern at 1440. But the 2D's ink ends at x 842 below y 737 there
     (the keel's leader), so the foot's right corner is free in Off too.
   - A key that moved between the first frame and the settled model would shift at the loft.
   - The note follows the key's corner.

No colour is new. The strake is the chunk's flyer, landed as card with its 1 px ink edge above the
0.55 film, as Hc made it. The note is ink on its own film, as in Hb.

## The five close calls: keep all five, and both thresholds (17/5 and 23/5)

| Window | Form | Call | Why |
|---|---|---|---|
| 1440 × 900 | wide | keep | The contract pins it wide, and it is the form drawn at 9.1. |
| 1280 × 800 | wide (r 3.36) | keep | Split would be 2 to 11% larger. Wide keeps the sky line and the face over the stern, which score highest, and the open face fits by the scaling rule above. Lowering 17/5 to flip this window would also put laptops near r 3.3 in split, for a gain in area no visitor sees. |
| 1536 × 730 | column (r 4.68) | keep | Split would be 0 to 8% larger. This band is 321 px tall, which gives the hull the vertical air that 1366's band lacked, and the open stack fits with room. |
| 1440 × 700 | column (r 4.68) | keep | Split would be only 4% larger. The same reasons apply. |
| 1280 × 680 | column (r 4.65) | keep | Split would be 7 to 16% larger, the widest margin of the five. Column still leaves about 45 px of vertical air and a 455 px column for the words. Split here would set the flat form over the stern of a hull 220 px tall: the form that scored lowest (8.75). |

None of the five is near check 1's floors. By the reserve model each is well over 1.3× main. My
early look reads 1280 × 800, 1440 × 790 and 1536 × 730 on the build, since the canvas drew none of
them.

## What to check on the build (Probe, and my early look)

- **Ha's 4 px from every hull ink pixel and every number, for every part above.**
  - With each of the 22 seats open, in both schemes.
  - At 1920 × 1080, 1440 × 900 and 1280 × 800 (wide), 1536 × 730 and 1366 × 625 (column), and
    1440 × 790 and 1024 × 768 (split).
  - My boxes leave 13 px. The extra margin is for the build's own geometry.
- **The steps' boxes stay equal across a walk** from the oldest face to the newest.
- **With the newest open,** its words hold through the flight (Hc).
  - In wide, the line from a stern seat near the sheer (0.0) to the landing passes just under the
    words' last line.
  - Watch that frame: the words' film would cut the plank for about 100 ms.

## Amended after my early look at 2edfdb1

**The wide note takes the key's own box.** Its left edge is `.band-head`'s left (x 1219 at
1440 × 900, 1059 at 1280 × 800) and its right edge the band's content edge, about 180 px. The links
go in two rows, the sentence clamps at 5 lines, and the foot stays on the key's foot.
- **Why:** the build settles its bow further right and lower than the canvas drew it. At 240 px
  the note stood 12 px from the settled bow at 1280 × 800 (the bow's ink at x 987, y 623), and a
  4-line sentence would leave 15 px at 1440.
- **What it gains:** the key's column is already cleared of the bow, which leaves about 19 to
  47 px.
- **Off was never the problem:** the 2D's bow passes 61 px off the note at 1280.

**Second look, at 86cbcb9** (Iris's words, committed by Atlas):
- **The column's week key stands on the band's foot.** Its foot is the note's foot, y 552 at
  1366 × 625, since the live pencil face ended 0.7 px over the key's head at 471.
- **The strake's number** is led out 6 px past its end in every form, split included, and fades
  in with the words.
- **The column's strake is capped at 195 px.** The face starts 52 px under the band's top, about
  0.48 of the hull's scale. Accepted this sprint.

## What I couldn't verify

- **The build's own geometry.** These boxes come from the canvas frames, which drew the hull as an
  absolutely placed sketch.
- **Off at 1366 and 1024.** The canvas drew neither. I assumed the note clears the 2D there because
  the 2D's own scale leaves the column free.
- **Dark.** The geometry is the same, but I didn't mock the inks.

**The mocks are in my scratchpad, not committed:**
- `mock-{wide,column,split}-{117,115}.png`. The 115 versions lay 115's "went wrong" on the deepest
  strake, as a stress.
- `mock-splitb-117.png`, the rejected landing at the column's top.

## Calls for forge-2's fix round (Iris, committed by Atlas)

1. **The split face's flat lines stop where the settled sheer comes within 4 px** (Ha's rule).
   Line 2 carries the laid date and is never cut with an ellipsis: at every split window, at the
   widest clock, its limit must exceed that clause's width, or it is a red, not a cut. On line 1,
   "Tested …" may take the ellipsis first on the longest goals.
2. **The column face drops 19 px (top at 71) where a 390 px column wraps the caption to three
   lines.** The threshold comes from the caption's longest form at the widest date. The caption's
   foot is at most the face's top − 8 at every column window.
3. **The column week key keeps the pencil row's slot,** as wide and split do, so nothing moves
   21 px at a merge. The key's slot, pencil row included, stands on the note's foot. This
   supersedes the second look's wording.
4. **At 1920 × 950 the settled bow must stay inside the band:** the rise budget comes from each
   window's own lens, the bow tip at least 8 px under the band's top rule and clear of the
   caption's column.

**Call 2 replaced (Iris accepted forge-2's default):** the face doesn't drop. At 1366 × 625 the
column (397 px) is under the longest caption's 402.1 px, a dropped face would meet the week key's
head, and a 404 px column turns D1 red. So only the caption's own measure becomes at least 404 px,
and its second line may run into the band's gutter where the column is narrower. Limits:
- the caption's second line ends at least 10 px clear of the band's right ink rule, on the glyphs,
  in every since form at every column window (under 10 is a red, not a trim);
- only the caption overhangs: the face, note, key and strake keep the column's right edge;
- the caption keeps two lines in every since form, its foot at most the face's top − 8;
- a known compromise for Lb, which re-lays the column for the makers.

**Third look, at 4a0bbf7:** caption-to-face is measured on the glyphs, at least 12 px (the box gap
is the face's top padding). At 1920 × 950 the 2D drawing takes the settled hull's length, from
each window's lens, so no ghost bow stands past the real one (forge-2). The strake number's fade
goes to Lb (`decisions.md` 8).
