# Sprint 105 proposal (Iris): Rebuilt since you looked

## The gap, scored

I read production on 7 Dec, 09:15 to 09:45 UTC (#185, the feed live with 105 drawing) in
Playwright 1.64's headless shell on SwiftShader, DPR 2, fonts warm. The scores are fresh against the
owner's calibration. My review of Ea, sprint 101, put Ea at 8.95 at 1440 and 8.45 at 390; the fresh
read is the stricter one.

| Window | What a visitor sees | D ×2 | O ×2 | C | F | Weighted |
|---|---|---|---|---|---|---|
| 1440 × 900 | The name and sky, then the ship across the band with 22 numbers and the key; the moment skipped on SwiftShader | 8.5 | 9 | 8.5 | 9 | **8.75** |
| 390 × 664 | Name, role, lead, five notes, crew line, links; the hull 295 × 74 at the window's foot, under the control row | 8 | 7.5 | 8 | 9 | **8.0** |
| 320 × 568 | The same with one note; the hull starts below the fold | 7.5 | 7 | 7.5 | 8.5 | **7.5** |

**What holds it down.** On a phone the picture is a thumbnail at the foot, or missing, so the first
window is a well-set résumé. The ship's best fact is invisible: in the 7 days to 7 Dec his crew
replaced 19 of its 22 planks, the paradox at this crew's pace, and the moment shows one plank (which
SwiftShader skips). A returning visitor sees what changed only by remembering numbers.

## The change, as a visitor sees it

**At 1440 × 900.** The sky and the band keep every box. After the loft settles, the crew's week
happens to the ship in about three seconds:
1. The planks laid since the base lift out together in pencil and drift astern.
2. For a beat the hull **stands open**: two older planks and the live pencil hang in a hull of
   lines, with its inside and the drawing behind showing through the gaps.
3. The planks go back in merge order, a beat each, every number inking as it seats.

**The caption** gains one sentence in ink: "Since 30 Nov his crew has replaced 19 of these 22
planks." For a returning visitor the base is their last visit, in the record's terms: "The newest
plank you saw was 98. His crew has replaced 7 of the 22 since." After 22 merges it becomes "Every
plank you saw has been replaced." A press or a key skips the replay; Calm, Off and reduced motion
show the still with the sentence. At rest it is today's ship.

**At 390 × 664.** The ship enters the first window straight under the lead, full bleed: 349 × 88 px
at y 274 to 362 (today 295 × 74 at y 552). The crew line under it becomes its two-line caption with
the same sentence, the contact links still end in the window (y 487; 484 today), and the notes
follow the motion row, one scroll down. The replay plays where the eye already is. At 320 × 568 the
hull is 287 × 72 at y 307, where today it starts below the fold.

**The base.** A first visit uses the last 7 days, named as a date; a week with no merge falls back to
today's one-plank moment and says so. A return uses one integer in this browser, `theseus:seen` (the
newest merge the visitor was shown), like `theseus:motion`: no timestamp, no identifier, nothing
sent. Their ship is recomputed from the records (`seatPlanks` up to that sprint).

## The sketch, scored

I drew it on production's own `/`, with the live 3D and fonts, by injection (`sketch.mjs`,
`sheet.mjs`). The contact sheet is
`/tmp/claude-0/-home-user-theseus-portfolio/02e4a520-c6d0-57b6-b492-21f0db33cfa2/scratchpad/iris105/sketch-105.png`.
On the phone, `display: contents` on the title block lets the band stand between the lead and the
links, and `--narrow-w` at 1.17 × the window refits the model. The open hull patches the card
shader in flight to discard the open-seat alpha on the 19 seats laid since 30 Nov (the refit frame
leaves 97 to 104 open). Painted area is Ed's method: the canvas alone, alpha ≥ 0.5.

| Frame | D ×2 | O ×2 | C | F | Weighted | First verdict |
|---|---|---|---|---|---|---|
| 1440 × 900 at rest, with the sentence | 8.5 | 9 | 8.5 | 9 | **8.75** | The same: nothing above the band moves |
| 1440 × 900, the replay (open, refit) | 9 | 9.5 | 8 | 9 | **9.0** | Better than the one-plank moment (8.7 fresh, sprint 100's canvas) |
| 390 × 664: hull 349 × 88 at y 274, 8.3% of the window (prod 6.0%) | 8.5 | 8.5 | 7.5 | 9 | **8.4** | **Better** (prod 8.0) |
| 320 × 568: hull 287 × 72 at y 307, 8.0% (prod 8 px in the window) | 8 | 8 | 7 | 8.5 | **7.9** | **Better** (prod 7.5) |

**Why the open hull:** with 19 planks out, the ship stands at the paradox's question. A jury
remembers a site that rebuilt half its hero image in front of them from a real week's merges; a
board reads 19 reviewed sprints in seven days, under his rules.

**What holds the sketch down:** the far side's seams cross busily through the gaps (the canvas
shades the inside); the phone's "10" is cut at the edge and 104's leader crosses the figures' row;
at 320 the caption runs three lines, so the links end 6 px above the fold.

## Beliefs and principles it serves

- **Belief 2, as an event:** a week of his agents' merged work rebuilds the ship in front of you.
- **Belief 3, spectacle first, on phones too:** the picture enters the phone's first window, and
  the one new moment enacts the paradox.
- **Belief 1:** untouched at 1440; on phones the lead stays above the ship and the notes go one
  scroll down, a trade the stop rule reads.
- **Principles 2 and 3:** only real merges move, counted from the records. **Principle 4:** one new
  moment, absorbing Ec's as its case of one. **Ed's gaps:** 1 in Fa, 2 in Fd, 3 in Fb and Fc.

**Defaults I'm steering away from:** a "What's new" panel, NEW pills or a "Welcome back" toast; red
and green diffs (D's redlining); a ticking counter or a scrubber; a scroll-driven replay; particles;
a turned bow-quarter phone pose (yaw −24, pitch 22 ran the bow off the edge, and Off loses its
registration).

## Sequence (each sprint leaves the site whole; none edits `content/` or an owner path)

1. **Fa (M, Forge; Probe's contract mutant first): the ship in the phone's first window.** Below 768
   the band stands between the lead and the crew line, full bleed, and the line becomes its caption
   with the server's 7-day sentence; the notes follow the motion row. From 1024 the sentence joins
   the caption column. 0 B of script.
2. **Fb (M, Pixel): the week, replayed.** Out together, open about 400 ms, in by merge order, with
   the refit capped at 1.6 s whatever the count. It runs on the settled frame, never the loft's
   clock, so a stalled loft still plays it.
3. **Fc (S, Pixel with Forge): seen without WebGL.** The 2D drawing plays the same beats on its
   server-drawn planks wherever the 3D is absent or refused.
4. **Fd (M, Pixel, with Forge on the line): since your visit.** The chunk reads and writes
   `theseus:seen`, the caption's box holds its height through the swap (CLS 0), and Off and Read as
   page keep the server's sentence.
5. **Fe (S, Quill, notes only): the demo as a returning visitor,** over two visits days apart.

## Stop rules

- **The canvas, before Fa:** better than production at 390 × 664 and 320 × 568, no worse at
  375 × 548, 360 × 560 and 390 × 844, and nothing above the band moving at 1440 × 900 or 1366 × 625.
  Otherwise the milestone doesn't start.
- **After Fa:** every contact link stays in every pinned phone window, LCP stays text, CLS is 0 and
  no script is added. Otherwise the band goes back under the links.
- **Fb and Fc are cut if:** a plank not laid since the base moves; the open beat reads as a wreck
  rather than a refit (on the storyboard, then in Quill's demo); it costs a byte on `/` outside the
  chunk; or it delays a fact or a contact link.

## Risks

- **The notes leave the phone's first window,** Ja's place for belief 1. The flagship note can stay
  where the height allows (390 × 844).
- **Wreck, not refit:** keep the open beat short, pencil out and ink in, the inside shaded. A
  22-plank return runs about 3 s, held by the cap and the skip.
- **Storage:** one integer, no banner. If the owner objects, Fd drops and the base stays 7 days (an
  Owner's pick that can be undone).
- **Spec churn and fill rate:** E5's link pins, the strip's fits, B3.7, `/trials`' quoted `@media`
  queries and the hand-off checks, which Probe's mutant names; 1.4× the phone's pixels, under the
  30 fps rule.

## What I couldn't verify

- **Not read:** a real GPU, phone, Safari or Firefox (the replay's feel), the dark scheme, 375 × 548,
  360 × 560 and 390 × 844, and Quill's words.
- **The count of 19** includes 104, whose merge record is on this branch; production's key dates 18.
- **One cold load** painted the name in the fallback face (Ed's gap 7, not the sketch).
