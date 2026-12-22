# Sprint 124: decisions (Atlas)

## 1. Phones are unchanged in La (Quill, contract)

The room under the links buys about 1.2× at most on phones, under the milestone's 1.5×. The crop
and its height come once, in Lb, rather than rewriting E1, W9 and S5 twice.

## 2. Iris's open-face direction and two looks govern the forms (`direction.md`)

All five close calls in the contract's form table stand, at 17/5 and 23/5. Her second-look
amendment was committed by Atlas (2b9d15e) because her run couldn't reach the shared checkout.

## 3. The registration miss was a rounding mismatch, fixed in the product (Pixel)

Forge's build put frame 1 1.118 px off the 2D at 1440 × 900, DPR 2 (B3.1's bound is 1.0). Chromium
rounds an svg root's paint offset and a canvas's composited place to whole layout px. Once the
canvas was clipped to the band, the two rounded from different origins. Pixel placed the canvas
whole steps from the drawing's corner (5dcfa15): 0.71 px at every pinned window from 768. The
bound and check stay.

## 4. The pencil number's keel guard reads at its own column (Pixel, 60242f3)

Wa's coverage under 5.0's number went from 0.15 to 1.00 at 1440 × 900. The chip clause's red is
a timing race main fails too (it reads mid-replay), so Probe rewrites it to read after the replay.

## 5. A leader and its number round alike (Pixel, 8e4b6b9)

B3.16 missed 119's leader at 1366 × 625 (1.1 px off its number), which predates the canvas fix.

## 6. The chunk takes +717 B, 205 B over La's +512 B share (Atlas)

The leader fix costs 153 B and can't drop its page-grid part without bringing the 0.9 px miss
back. The milestone's 6 KB holds it, so it comes from Ld's suggested share (now about 1.4 KB).
That is within the milestone's rule, which cuts only past 6 KB. Pixel-2's bow rule (2540083)
added 105 B more: the chunk is 190,302 B as built, +717 over main's 189,585, so Ld's share is
about 1.3 KB.

## 7. The column's caption may run into the band's gutter: a known compromise for Lb (Forge, Iris's call)

At 1536 × 730, 1440 × 700 and 1280 × 680 the column is 390 px wide, and 397 at 1366 × 625. The
caption's longest since form, "Since 30 Nov it has replaced 19 of the 22.", needs 402.1 px to set
two lines. A third line touched the face (FS3 on the live fixture at 1536 × 730).

- **Built:** the caption's measure alone is at least 404 px, so its ragged second line may run up to
  14 px past the column's edge. At the widest form it ends about 13 px inside the band's right edge.
  The face, the note, the key and the strake keep the column's edge.
- **Measured and turned down:**
  - Dropping the face 19 px under a three-line caption (Iris's first call). At 1366 × 625 the rest
    face would end about 159 px down the band, over the key's head at 156.7 once the key keeps the
    pencil's slot.
  - A 404 px column. The hull is 0.8% smaller at 1366 × 625 and 1.3% at 1536 × 730, and the chunk's
    tally then puts a tick a pixel past its copper dot at 1366 × 625. D1 goes red, where the sprint
    head passes.
- **Lb** re-lays the column for the makers and can give the caption its own room then.

## 8. The strake number's fade waits for Lb (Atlas)

Iris's "should": on a press the landed strake's number shows at full ink while the note fades in.
Lb re-lays the open face for the makers, so it takes this, to Iris's four terms:
- it comes in with the words (540 to 700 ms) and goes first on the put-back (0 to 114 ms);
- it stays out of the accessibility tree;
- it keeps its place, led out 6 px, 13 px at 600;
- it moves nothing and adds no Tab stop. As a real element, it sits beside the note, not in it.

The proof is a frame on Playwright's clock at the press with no number while the note is at 0;
computed style reads 1 even while paused, so only pixels count.
Also for Lb: at 1280 × 680 the live face hides the agent's line, though the column has 109 px
under it.

## 9. The 2D takes the lens's rise in split; the smaller ghosts wait (Atlas)

forge-2 (5dd6710) sizes split's 2D from each window's lens, so at 1920 × 950 the 2D and the
settled 3D are one length (1544 px) and the roof no longer acts there. The roof still trims the 3D
in column and below 1024: 14 px at 1366 × 625, 7 px at 1536 × 715 and 29 px at 792 × 575. The same
chord method applies there, but it moves the column's placement, so Lb takes it with its re-laid
column.

## 10. CI's red was LCD text over the canvas, fixed with a layer (forge-3, 7a25376)

Three FS reds in CI that passed locally had one cause. GitHub's runner paints text with LCD
smoothing; this container forces grayscale. The face's full form got a layer only while the canvas
showed, so its text painted grayscale with the canvas and LCD without it, and Iris's metric counted
the fringes as hull ink. `.face-full` now has `will-change: opacity`, as the flat form has, so its
raster is the same either way. Reproduced here with an LCD fontconfig: FS1 and FS3 pass on both
renderings. The plank numbers flip raster the same way on CI (8 to 20 px on the metric's box); no
check fails on it, and a later sprint takes it.

## 11. Fit 2's words say where it acts (forge-3, 51805db; Lens)

La moved fit 2's declarations under 1366 px, so `/trials` stamped an effect from 1280 that didn't
happen there. Its words now say "From 1366 px wide": the column face starts 2 to 4 px higher, its
words 2 px nearer the number, and over the turned model its lines tighten (19 and 21 px). Query,
`where` and covers are unchanged; T19–T21's row 2 follows the words.

## 12. Below 1024 the open face's steps keep one place (forge-3, 31b77d6)

The close-out's retro seated 124 as the newest plank, and FS5 went red at 768 × 1024: the steps
stood under "what went wrong", which takes one to three lines, so "‹ 123" stood 17 px above
"‹ 122". It passed on 470c0bf by chance (123 and 122 both two lines). Iris's fixed-foot rule now
holds below 1024 too: the sentence has a slot as tall as its clamp, and the links stand under it.
A face with a shorter sentence shows more air above its links (up to 34 px). From 360 to 767 every
open face is 171 px tall, as 115's already was, and at 390 it still ends above the contact links.
