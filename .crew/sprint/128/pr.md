# Sprint 128: The card in light (Lc)

**Goal (from the roadmap):** the model on `/` is lit as the white card the owner approved: a lit
lap edge under each seam, the hull's soft shadow on the film, in both schemes, at 30 fps on phones.

**Size:** M. Pixel built the light; Iris directed (`direction.md`) and took an early look (ship);
Probe wrote the checks first. Scope and calls are in `decisions.md`.

## What a visitor sees

On `/`, at every window and in both schemes, each plank's top seam now catches the light from the
upper left: a hairline lighter than the plank under the ink, then a soft shade beneath it that
never runs past a third of the plank. The hull reads as white card with relief instead of a flat
coloured drawing, while each week's planks keep their one wash. The shadow on the film is fixed at
full size: no dark halo over the stern on phones, a soft end above the band's foot instead of a
slab the rule cuts, and no line where the week key's box meets it. The light comes in with the
loft, so the first frame is still exactly the 2D sheet; Calm and reduced motion show the lit,
settled frame. Off, forced colours and no WebGL are unchanged. /crew and the Log are
pixel-identical to main (Pixel's read).

## Contract and results

`.crew/sprint/128/contract.md` (Atlas), following Iris's `direction.md` (checks 1 and 4 amended
after her early look: a lift is read as the share of headroom it closes). Probe's checks are in
`e2e/card-light.spec.ts`, red on 7d77cea (before the light) where the light is new.

| Check | Result |
|---|---|
| CL1: the lap and shade at each top seam, 4 windows, both schemes; none at sheer, butts, open edges | pass (red before) |
| CL2: the washes still sort, read off the seams | pass |
| CL3: the film shadow: no halo, a soft end over the foot, no step at the key | pass (red before) |
| CL4: the light enters with the loft; Calm and reduced motion lit and settled | pass (red before) |
| CL5: Off, WebGL refused, forced colours: no canvas, no WebGL | pass |
| CL6: phones: the quality step engages within 3 frames over 22 ms (fps reported: 19.9 on SwiftShader, not a phone read) | pass |
| CL7: at most 8 draws a frame, no frame at rest | pass |

**The mutant:** light under the sheer and a 14 px shade, both caught by CL1 at all four windows.
What no check reads: the pencil's plank taking no light (no pencil on the default server), /crew's
and the Log's frames, lifts 5 and 6's run, contrast at 1366 and 390. At 390 CL1 asserts only the
shade's peak and run: the lap's lift and dark's no-doubled-seam are reported, not asserted, and the
lap's lift is never asserted on wash 0 (Iris's amended direction; Lens's nit).

**Kept checks moved (re-recorded, never looser):**
- **B1.8's E11** (`plan.spec.ts`) took plank medians 1 px in from the seams, where the light now
  sits; it reads away from them (direction read 7), thresholds unchanged.
- **G7** (`ship-moment.spec.ts`) and **B4.23** (`live-layer.spec.ts`) take Lc's +800 B chunk share.
- **WK1, WK2, WK4** (`band-walk.spec.ts`) read a kept site pinned to the records up to 127: 128's
  plank lands on seat 4.1, wholly in view at both ends on a phone, so the newest plank no longer
  walks. A guard fails the check if the pin opens anything but 127; every assertion kept.
- **X5 and Z6** (`laid-open.spec.ts`) count a door pixel only when it differs in 2 of 3 shot rounds:
  Chrome's first raster of the phone 2D's hull curve differs by 30 px from later ones with no change
  on the page. A real door paint (9,403 px; a 2 px border, 729 px) shows in every round.
  Round 4 (9f04320): the vote alone wasn't enough, since CI caught the first raster in two of three
  rounds (30, 31, 0 px). Chrome keeps the load's first raster of the phone 2D until the first
  invalidation, even 3 s after load. `doorPaint` now adds and removes a no-op style first, and shoots
  each state (door shown and hidden) until two shots in a row match, at most 10, failing loudly if a
  state never settles. The 16-level threshold, clip, word mask, three-round vote and expected 0 px
  are unchanged. Three local runs read 0 px at every window. A 2 px outline drawn inside the door is
  caught in every round: 2,115 px at 390 x 664, 3,186 px at 768 x 1024.
- No check is retired.

**Riders:** a Back or Forward stops the phone's walk; a second Enter mid-walk is swallowed (a tap
still stops the walk, decision 3). The glide rider was cut: it turned E22 red (decision 5).

**Fix rounds:** four, the fourth on a check only (Z6's door read, above; no product code). E22 (the glide rider, cut) and I1 (`home-merge.spec.ts`): after a live ink the
film shadow still faded by the week key's old, taller box; the key's boxes now ride in the canvas's
fit (73fa7f2, decision 6). Round 3, on Lens's changes: watching the key sent a key resize through
the full refit, flashing the inked plank for a frame at a merge (reproduced, 23,908 px) and turning
I3, D3 and V5 red. The key is now re-read at the ink instead (ba6a021, decision 7); I1 stays 0 px
off at 1440, 1366 and 1024, and I3, D3, V5 pass. T37 went red on 128's own record: the goal is
shortened to two lines (decision 8). T28's red on /evals is a CI flake (passes locally, untouched). On 01feffc, G5
timed out and G6 read no `data-marked` after a stalled loft in a slow CI shard. Both passed twice
each locally on that head (3.1 min), and both passed on this branch's previous run; they're named
here as unconfirmed CI load.

**Budgets:** the chunk is +596 B by G7's method over 191,258 (share 800). Draws unchanged (at most
5). `/`'s HTML unchanged. No new script outside the chunk.

## Decisions

`.crew/sprint/128/decisions.md`.

## Not verified

A real GPU, Safari, Firefox or a phone, so the 30 fps budget is reported, not proven. The whole
suite ran only in CI's shards.
