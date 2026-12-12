# Probe on sprint 108 (Fc, seen without WebGL)

The checks are M1 to M6 in `e2e/plan-replay.spec.ts`, written before the build from `contract.md`
on branch `probe/108`, off `e6ca686` (the contract on main's code). The oracle for which seats
replay, their order and each seat's leaving plank is Fb's, `e2e/moment.ts`'s `replayOf`, through
`e2e/replay.ts`'s sites; nothing reads `lib/`.

## Hooks: none new

No check needs a new attribute or class. The drawing's existing `path[data-plank]` (the seat),
`data-wash` and the `--wash-N` tokens are enough, with the oracle naming the seats. So Fc's markup
costs only what the beats and the rims themselves need against E23 (G7).

What the reads do need, so build to these:

1. **The beats are CSS `@keyframes` animations on elements inside `main > [data-plan]`.** The reads
   find them in `document.getAnimations()` on `document.timeline`, catch them as they start, and
   later pause them and seek them together. Not SMIL (`<animate>`), not script, and not CSS
   transitions: a finished transition can't be sought again, and with no script nothing changes
   state to start one anyway.
2. **All the beats' animations start together**, in one style change: with no script on the first
   style (first paint), with script when the control's Full and Calm turn `disabled`. Stagger the
   ripple and the refit with `animation-delay`, not with animations that start later.
3. **With script, before the refusal, the drawing is the server's settled drawing:** no animation in
   it, no rim, nothing rewound. This is the reference every read compares with: Full, WebGL refused,
   `requestIdleCallback` held so the refusal never comes (`[data-motion][data-mode="full"]`, no
   disabled button, `[data-model]` with no `data-state`). So never key the rewound or marked
   state on something that is already true then, such as `[data-model]:not([data-state])` alone or
   `[data-mode="full"]`.
4. **Each seated plank's fill keeps following `data-wash` and `--wash-N`** on that reference page:
   the seat map paints `main > [data-plan] path[data-plank][data-wash]` through them
   (`paintSeats`). Put no `data-plank`, `data-sprint` or `data-wash` on any element you add (a
   leaving plank's copy, a rim): kept checks count `[data-plank]` (B1.8's 22 in print, B1.4's
   seats, G-checks' `servedSeats`), and E16 (W11) weighs every `data-wash` in the markup.
5. **The beats end inside the budget by their declared timing:** every animation's
   `startTime + getComputedTiming().endTime` at most load (`loadEventStart`) + 3,600 ms, and with
   script at most the refusal + 3,000 ms. No infinite animation. The refusal's time is when the
   DOM first has `[data-motion] button:disabled` (a MutationObserver), and no animation may start
   before it.
6. **The marked still never runs an animation in the drawing,** from the first frame on: Off
   stored, reduced motion (with WebGL refused, or no script) and print. **In print with script the
   control never turns refused:** the loader asks for a screen before it probes WebGL, so the
   control stays Full. Print's marks must come from `@media print` alone.
7. **The swatch is the one `aria-hidden="true"` element inside each `[data-since]`,** with no text.
   The reads find it that way; a second aria-hidden element in the sentence fails M5.

## The checks, and how each reads the contract

All windows are DPR 1, light. "Settled" is item 3's page. A seat map is `offMap` on that page; seats
mapping fewer than `TOO_SMALL` (60) pixels are named, not read.

| Check | Where | What it asserts |
| --- | --- | --- |
| M1 | Scripts on, WebGL refused, Full (sampled every 20 ms at 1440, 40 ms at 390, 50 ms on one seat). 1440 x 900 and 390 x 664 on the default server, and 1440 x 900 on the one-replayed-seat records (`sinceSite(crew, 1)`, shared with G3 and G6). | Settled until the refusal (no animation in the drawing while it's held). Then animations play: no earlier than the refusal (a frame's slack). Each replayed seat at beat time 0 shows its leaving plank's face: the median within 0.02 OKLab L and 4 ΔE of `--wash-N` for that sprint's wash (`e2e/wash.ts`'s `washesOf`), or `--card-old` for an original. Each replayed seat changes (75% of its pixels more than 16 levels off settled at some sample) and ends at its settled fill. The seats leave in merge order (below). No plank outside the replayed seats leaves its settled fill (E20's 0.02 L, 4 ΔE, opaque) at any sample. Every animation ends by load + 3,600 ms and refusal + 3,000 ms. At load + 3,600 ms in real time the drawing is within 48 levels of settled on all but 1% of covered pixels (reading 7), and the same with every animation at its end. |
| M2 | No script, 1440 x 900, default server (sampled every 40 ms). | M1's reading, with "starts on first paint": the earliest animation's start at most 250 ms after `first-paint`. |
| M3 | 1440 x 900, default server: Off stored; reduced motion with WebGL refused; print (`emulateMedia print`) with WebGL refused. One-replayed-seat records: Off stored. | No animation in the drawing, running or seen, from the first frame to 1 s past the mode (Off shown, the refusal, or in print the control's first mode). Against settled, with the drawing's top placed 300 px down in both: at most 1% of covered pixels more than 8 levels off outside the replayed seats' regions (mapped pixels plus 3 px), and inside each replayed seat at least 3% of its mapped pixels and 10 px off. Copper pixels (within 12 ΔE of `--accent`) are no more than settled's. Print: the ground is white on paper and film on screen, so print is read inside the hull's planks against Off's marked drawing (all but 1% within 8 levels). |
| M4 | WebGL on, 1440 x 900: Full to `data-moment` done, and Calm stored to rest. | No animation in the drawing from the first frame to 500 ms past done, and the model came up. Green on main by design: it guards that the 2D never plays under the model. |
| M5 | `/` at 1024 x 768 and 1440 x 900 (the key's caption), 390 x 664 and 320 x 568 (the crew line), WebGL refused; 320 x 568 with no script; `/read` at 390 x 844. | One `[data-since]` shown. It has one aria-hidden element, with no text, shown, 18 x 11 within 0.5 px. It comes before the count's text node in the DOM, its right edge at or left of the count's first glyph, on that glyph's line. At least 10% of its box is painted more than 32 levels off the page's ground. The sentence's words are the oracle's (`shipOf().since`). Its lines, counted from its text, are the same with the swatch shown and with it `display: none`, and on the crew line one line within 51 characters. At 1440 the key's week rows are the oracle's. |
| M6 | Off stored; WebGL refused. | With Off stored, `/`'s decoded script bytes over a 404's are 2,039 B, read on the base by this check. With WebGL refused, G7 holds the same 2,039 B and E23's HTML budget, unedited. At 1440 x 900 and 1366 x 625 with WebGL refused, E5's boxes above the band are the same before the refusal (held), 1 s into the beats, after them, and with the swatch hidden. CLS is 0 from load through the beats. At 1440 x 900 the page's LCP entry (buffered) is text outside the drawing, with no url. B1.9 holds the 4x-CPU LCP read in Full. |

### Readings I chose where the contract is loose

1. **The beats are read on their own clock.** After the real-time shot at the deadline, every
   caught animation is paused and its `currentTime` set to T less its start's offset from the
   earliest start. Beat time T is sampled every 20 ms to 1,100 ms and every 100 ms after, to the
   last animation's end (every 50 ms on the one-seat records). The frames a visitor sees are these
   frames, so a loaded CI machine can't reorder the ripple.
2. **"The seats start leaving in merge order."** A seat starts leaving at the first sample where
   75% of its mapped pixels are more than 16 levels off beat time 0 (G3's reading). In merge order,
   no seat may start more than 150 ms before the seat before it. That's G3's 9 frames: a pencil
   plank drifting astern over a neighbour reads as the neighbour leaving. With 10 or more seats,
   the last must start more than 150 ms after the first, which a reversed ripple fails. Any CSS
   meets this if each seat's leaving is delayed in merge order.
3. **"Rewound"** is read at beat time 0, every animation at its own time 0 (in its delay if it has
   one). So the rewound face must show there: as the 0% keyframe with `animation-fill-mode:
   backwards` (or `both`), or as a static style that applies while the beats are on.
4. **"Matches its own settled screenshot."** The contract's "own settled screenshot" (the same page
   with its animations finished) would pass a drawing that ends rimmed. So the end is held to the
   server's settled drawing, beat 6's "exactly the server's settled drawing, with no rim". It is
   read twice: in real time at the deadline, and with every animation at its end.
5. **"Differs from an unmarked Off."** After Fc no Off is unmarked, so the unmarked drawing is
   item 3's page. On the base it is the Off drawing pixel for pixel at 1440 x 900 and 390 x 664
   (and the no-script and the refused drawings too): a scratch read compared the PNGs.
6. **"No plank outside the replayed seats changes"** has nothing to read on the default server,
   where all 22 seats replay. So M1 and M3 add the one-replayed-seat records, where 21 planks must
   not move and must not be rimmed: what a rule keyed on the wrapper instead of the replayed seats
   would get wrong.
7. **The end is read at 48 levels, not E20's 8.** A plank whose animation holds its last frame
   (`animation-fill-mode: forwards` or `both`) paints as a group of its own, so the seams' and
   leaders' edges redraw. Nobody can see it, but it measures 2.0% of covered pixels off at 8 levels
   at 1440 and 1.5% at 32 levels at 390 on my scratch build. At 48 levels the same build reads
   0.02% and 0.45%. A rim left on still reads: pencil is 53 levels or more off every light wash.
   Each replayed seat's median is also held to E20's 0.02 L and 4 ΔE. If you end the beats with no
   held state (`fill-mode: backwards`, the last keyframe the settled value), the done drawing is
   the settled one pixel for pixel.
8. **The clip stops above the motion control.** At 390 x 664 main's control slot lies over the
   drawing's last 8 rows, and its buttons restyle when they turn disabled. So every shot is cut at
   the shown control's top where they overlap.

## Kept checks the change turns red (before the build)

First I read the specs: every check that reads `/`'s 2D drawing's pixels or fills, or the
sentence's box or width, with WebGL refused, no script, Off, reduced motion or print. Then I ran the
likely ones against the scratch build below. That was 61 tests in `plan`, `phone-ship`,
`model-off`, `model-fallback`, `sheet-foot`, `tablet-window`, `phone-window`, `particulars`,
`ship-moment` and `motion`, run with `PLAYWRIGHT_BASE_URL` (so the told sites skip): 47 passed, 8
failed, 6 skipped. The rule behind most of the reds: a read with WebGL refused (or with no script)
that lands within 3.4 s of load now lands mid-beats, and a read in Off, with reduced motion or in
print now sees the rims. Each check that turns red waits for the beats to end (the drawing's
animations finished), or reads around the rims, with the reason.

**Red on the scratch build, from Fc:**

- **B1.8** (`plan.spec.ts`). Its WebGL-refused page compares the drawing's pixels across scrolls
  from about 2 s after load ("the drawing's pixels at scroll 120 / 400 / after a full scroll and
  back, WebGL refused"). That is mid-beats on any build. It should wait for the drawing's
  animations to finish before its first snapshot.
- **B3.15** (`model-fallback.spec.ts`), **B3.5's 700 px narrowing** (`model-off.spec.ts`) and
  **B3.19** (`motion.spec.ts`). Each reads "the Off page", meaning WebGL refused, right after load
  with `e2e/model.ts`'s `drawing()`, which counts the planks `checkVisibility({opacityProperty})`
  shows: "planks on the Off page" read 14, 11 and 0 of 22. Any build whose leaving planks fade or
  hide turns them red. They should wait for the beats to end.
- **E22** (`ship-moment.spec.ts`), in Off at 390 x 664: "a click on 2.2, the newest … no place to
  press", and with it the touch drag's 0 px scrolled. The rims are no-seat pixels in `offMap`, and
  on the phone's thin newest plank they took every pixel the map keeps. The scratch rim is 3 px
  inside; Pixel's, about 3.5 px from the seam, can do the same at 390. It should map the seats on
  an unmarked page (the held refusal) and press in Off.
- **B1.4 / E10** (`plan.spec.ts`), WebGL refused: "planks off their wash's hook or colour", light
  and dark. Each seated plank's computed `fill` is read right after load, mid-beats, and the
  scratch build animates `fill`. A build that animates only `opacity` and `transform` on copies
  keeps it green. Otherwise it waits for the beats.
- **E1** (`phone-window.spec.ts`), "today's records draw what / serves" at 390 and 320. It renders
  `LinesPlan` itself and compares the result with `/`'s served drawing, so any attribute Fc adds to
  the paths that a render without the replay prop doesn't add turns it red. The scratch build's
  `data-probe` and `--k` did. Pixel's per-path hooks would too, unless the spec passes the replay.

**Red on the scratch build, not from Fc:** B3.5's "plank numbers hidden in print after the model
settled" (`model-off.spec.ts`). The page is Full with WebGL, read mid-way through Fb's replay on a
loaded machine (16 numbers hidden is the replay hiding its new numbers). Fc changes nothing there,
since M4 holds the 2D still under the model.

**Read and green on the scratch build:** F4 and F5 (the swatch adds no text; the lines held),
`sheet-foot`, `tablet-window`, `particulars` (P4 and P13 with WebGL refused), G1 to G7 and the rest
of `ship-moment` (Full with WebGL; M4 guards the 2D), `plan.spec.ts`'s B1.9, C6, C9 and B2.5.

**Not run, read by eye:** `window.spec.ts`'s `watchSheet` (Full with WebGL, so no beats);
`live-layer.spec.ts`'s "nothing animates" (feed fixtures, skipped under a base URL; it opens `/` in
Full, so it should hold); `cards.spec.ts`'s reduced-motion "no animation" (Calm with WebGL in CI);
`invariants.spec.ts` (skips `/`).

## Red on the base, and proved on a scratch build

On the sprint's base (`e6ca686`), a fresh build, `PLAYWRIGHT_PREBUILT=1 PLAYWRIGHT_PORT=3341`
(the one-seat site included), at `606caa5`:

| Check | On the base | Why |
| --- | --- | --- |
| M1 | red | "CSS animations in main > [data-plan] (the beats) … none", at 1440 and 390 on the default server and on one seat. |
| M2 | red | The same, with no script. |
| M3 | red | "replayed seats with no mark inside" for Off, reduced motion, print (all 22) and one seat (2.2). Nothing else fails: no animation, nothing outside the seats, no copper. |
| M4 | green | A guard: Full and Calm with WebGL run no 2D animation today, and must not after. |
| M5 | red | No aria-hidden element in `[data-since]` at all six visits: no swatch. |
| M6 | green | A budget guard: 2,039 B with Off, CLS 0, boxes still, LCP text. It must stay green. |

To prove the checks can pass, I built a crude Fc as a scratch copy, never pushed. It uses
`@keyframes` per replayed path, delayed by merge order and keyed on a scratch `data-probe` and
`--k`. Leaving: wash-3, then pencil, lift and fade. Refit: pencil, then its own wash. The rims are
a 6 px pencil stroke, and the swatch is a span. All six checks pass on it, the one-seat site
included (`playwright test e2e/plan-replay.spec.ts`, 6 passed). With its ripple reversed
(delay `(21 - k) * 40 ms`), M2 fails on exactly the spread clause ("-840 ms"), so the order read
bites. Its first draft held the hole after the refit (the refit's last keyframe took the out's
held opacity), and M1 failed on "not back at their settled fill", so the end read bites too.

## Shards and time

`plan-replay.spec.ts` sorts after `particulars.spec.ts`, so it lands in shard 4, which took 17:47
on main's last green run (48888560254; shard 2 20:06, cap 30). From `--list --shard=n/4` (as CI,
`PLAYWRIGHT_PREBUILT=1`, no base URL), with the file against without it:

- Shard 1 gains keel.spec.ts's K3.
- Shard 2 loses K3 and gains log-record-labels.spec.ts's three T30 tests.
- Shard 3 loses those and gains particulars.spec.ts's P2 to P6.
- Shard 4 loses P2 to P6 and gains M1 to M6.

M1 to M6 take about 93 s of test time on the scratch build (M1 35 s with the one-seat site, M3 19,
M6 14, M2 11, M4 8, M5 6), on two workers on a loaded 4-core machine. That is over the ~1 min aim,
and most of it is real time: each beats read waits out the 3.6 s deadline, and one-seat's site is a
copy of `.next`. Shard 2's margin is about 10 minutes and shard 4's about 12.

## Kept checks rewritten for Fc (for Lens)

Every edit keeps its check's meaning: each one reads the drawing the visitor settles on, as before
Fc. No `expect(` was removed and no skip added. On a page with no beats (main, Off, print) the waits
return at once.

- **`e2e/plan.ts`, two new assertion-free reads.** `beatsDone(page)` waits up to 5 s for the
  control to turn refused, then for every `document.timeline` animation in `main > [data-plan]` to
  finish. `holdRefusal`, moved here from `plan-replay.spec.ts` unchanged, holds
  `requestIdleCallback`, so the refusal never comes and the drawing stays settled and unrimmed.
- **B1.8** (`plan.spec.ts`). The WebGL-refused page waits `beatsDone` before its first snapshot.
  Why: it compares the still drawing's pixels across scrolls from about 2 s after load, and since Fc
  that is mid-beats. What a visitor sees still drawn across a scroll is the drawing after its
  replay.
- **B3.15** (`model-fallback.spec.ts`), **B3.5's 700 px narrowing** (`model-off.spec.ts`) and
  **B3.19** (`motion.spec.ts`). Each `offDrawing` waits `beatsDone` before `drawing()`. Why: "the
  Off page", with WebGL refused, is these checks' picture of the whole drawing. Read mid-beats, a
  leaving plank is faded out, and `drawing()` counted 14, 11 and 0 of 22 planks on the scratch build.
- **E22** (`ship-moment.spec.ts`). The 2D seat map (`aimAt`) is taken on the WebGL-refused page
  with the refusal held, instead of on an Off page. The presses themselves stay in Off. Why: since
  Fc, Off is the marked still. Its rims are no seat's pixels, and they took the phone's thin newest
  plank (2.2) out of the map ("no place to press"). The held page draws the same drawing in the
  same place as Off: on the sprint's base its drawing is Off's, pixel for pixel, at 1440 x 900 and
  390 x 664.
- **B1.4 and E10** (`plan.spec.ts`), on Pixel's build. B1.4's WebGL-refused page calls
  `beatsDone` after each load whose drawing it reads: the five widths' seats and lettering, the
  numbers' contrast in both schemes, and E4's simplified drawing. The legend's words aren't read
  from the drawing, so that load doesn't wait. E10's "WebGL refused" load calls `beatsDone` too;
  Off and print have no beats. Why: Pixel's beats hide each laid seat's number until its plank
  inks, and set each laid plank's `fill` while they play. The settled drawing is what both read.
- **E1** (`phone-window.spec.ts`), on Pixel's build. Its own renders of `LinesPlan` now pass the
  replay, as `components/sheet.tsx` passes `shipKey(...).replay`. It comes from the oracle,
  `replayOf` over the records up to each newest merge, as `{ into, out }` with "original" as null.
  The live render passes the pencil, whose seat never replays. Why: since Fc, `/` draws the laid
  planks in a group of their own, with a rect, a filter and `--i` vars. Without the replay the guard
  "today's records draw what / serves" compares two different drawings.
- **B1.8's lettering read** (`plan.spec.ts`, the "Off, no WebGL, scripts off, print and reduced
  motion" loop) calls `beatsDone` for WebGL refused and scripts off. Why: on Pixel's build "plank
  numbers shown" read fewer than 22 there, because laid seats' numbers stay hidden until their
  planks ink. `beatsDone` now waits from the test, with no page timer, so it also works with scripts
  off: it reads each animation's end against its `currentTime`.
- **B3.19** (`motion.spec.ts`): with Off stored, "the sheet below the bar is the refused page's to
  the pixel" is now read against WebGL refused with reduced motion. Why: since Fc, Off is the marked
  still, and so is WebGL refused with reduced motion, while WebGL refused alone plays the replay and
  ends unrimmed. On Pixel's build the rims differed in both schemes at both sizes. The meaning holds:
  Off draws what a visitor with no WebGL who sees no motion sees. The title says so.
- **W10** (`phone-window.spec.ts`): `everyPlank` (the open and resting fixtures at 1440 and 390)
  and the lettering-rule loop call `beatsDone` after loading `/` with WebGL refused. Why: on Pixel's
  build "the plank numbers lettered on the open / resting fixture at 390 x 664, one each" and "the
  newest's place on the phone" were read mid-beats, with laid numbers hidden until their planks ink.
- **B3.5's "Off paths download nothing"** (`model-off.spec.ts`, not Fc's): its print read after
  the model settled now waits `restPlayed`, not `data-state` at rest. Why: since Fb, settled isn't
  still. The 3D replay plays after it and hides its new numbers until each plank inks. On two
  workers it read "plank numbers hidden in print after the model settled" (16 to 23) in two of my
  three runs, and it passed alone. Fb's list of kept checks missed it (`.crew/sprint/107/probe.md`).
- **G7 / E23** (`ship-moment.spec.ts`): the early site's HTML pin is re-recorded from 28,410 to
  28,728 B gzip, by Atlas's call (decisions.md 5). That is G7's own read of Fc's final build
  (a328f79); Pixel measured 28,726. The +256 B budget runs from it, as before. Fc adds 601 B: 329 B for the rim's two
  `feMorphology` filters, kept in the page because Safari is unreliable on data-URL filters, and
  272 B for the beats' markup. The script pin (2,039 B) is unchanged.

Run on the sprint head (`a141739`: Forge's legend, no beats or rims yet), fresh build, the first
five edits with `--grep "B3.15|B3.5|B3.19|B1.8|E22|M5|M6|M3"` on two workers:

- B1.8, B3.15, both B3.5s' 700 px narrowing, B3.19, E22, M5 and M6 passed.
- M3 failed as it should: no rims yet.
- B3.5's "Off paths download nothing" failed on "plank numbers hidden in print after the model
  settled" (23 hidden). Run alone it passed (22.5 s). It is the Full page read mid-way through Fb's
  replay on a loaded machine, as on the scratch build. That is Fb's timing, not Fc's, and it isn't
  edited here.

Run on Pixel's build: a328f79's product code (the same as 42a6377's), built fresh, with this
branch's e2e. Seven specs (`plan-replay`, `plan`, `ship-moment`, `phone-window`, `model-off`,
`model-fallback`, `read`) on two workers: 32 passed, 2 failed. The failures were W10 (fixed above,
then green run alone) and B3.5's Off paths (Fb's timing, fixed above, then green twice on two
workers). G7 read the early site's `/` at 28,728 B gzip against the new base, with E23 and the
2,039 B script figure kept. M1 to M6 all passed. Before that, B1.4, B1.8, B3.15, B3.5's narrowing
and B3.19 passed together on the same build.

## Iris's read (`.crew/sprint/108/iris.md`), applied to the checks

- **C, the crew line's words** (decisions.md 6, replacing decision 4's change): the phone's and
  /read's sentence is "Since <date> his crew has replaced <n> of <total>." (or "… has replaced all
  <total>."). `e2e/ship.ts`'s `phone` oracle, F4's title and `phone-ship.spec.ts`'s header comment
  read it so. The desk's "it has replaced <n> of the <total>." is unchanged. M5 finds the count
  from the words it expects, so the phone's "21 of 22" is found as the desk's "21 of the 22" is.
- **B, no legend on /read:** M5's /read visit (390 x 844) now expects no aria-hidden element in
  `[data-since]`, and reads none of the swatch's clauses there. Its words are still the oracle's.


## Fix round 1: every refused or scripts-off read of `/`'s drawing (for Lens)

CI's run on 6e44ba8 found seven reds of mine that the per-check edits above had missed: B4.15,
B4.24, B3.1, B3.7, B3.16, B2.3/E12 and M3. A separate eighth, invariants, is Pixel's, in product.
Each one read `/`'s drawing with WebGL refused before the beats had ended. So this round fixes the
cause where it lives, the suite's refusal, instead of check by check. Then it sweeps what that
can't reach.

- **`refuseWebGl` (`e2e/webgl.ts`) now fast-forwards the beats on `/`.** It finishes every
  animation in `main > [data-plan]` at the moment the control turns refused (a MutationObserver,
  so no read can land between the refusal and the next frame), and on each frame for 10 s from the
  start. `finish()` jumps each animation to its end, which M1 holds to the server's settled
  drawing. So every kept check that refuses WebGL on `/` reads the drawing a visitor with no WebGL
  is left with, which is what each of them meant before Fc, at no cost in time.
  - It covers every `addInitScript(refuseWebGl)` and every `openModel({ refuse: true })`:
    `home-door`, `invariants`, `keel-ways`, `keel`, `live-layer`, `particulars`, `phone-ship`,
    `phone-window`, `plain-words`, `plan`, `read`, `sheet-foot`, `sheet`, `ship-moment`,
    `tablet-window`, `window`, `model-*`, `motion`, `crew-replay-home`.
  - The pages fixed so far include sheet's B2.3/E12, live-layer's B4.15 and B4.24, model-landing's
    B3.1 and B3.7, and motion's B3.16.
  - The refusal itself is unchanged, now named `refuseOnly`. Only the beats' own reads use it
    (`openModel`'s new `beats: true`, in `plan-replay.spec.ts`).
- **`openModel`'s `goto` of `/` with WebGL refused or scripts off waits `beatsDone`** unless
  `beats: true`. Init scripts don't run with scripts off, so a no-script page can only wait the
  beats out. `beatsDone` now stops waiting as soon as nothing more can come: the control is
  refused, the model has a `data-state`, or the page is in print or forced colours.
- **live-layer's `openHome`** waits `beatsDone` after the load. B4.24's "nothing animates at load, 2
  s later and after a scroll" keeps its meaning: nothing animates but the beats, which are M1's to
  read and which the refusal has already finished.
- **Scripts-off page loads that aren't `openModel`.** Swept by hand:
  - home-notes, invariants (the body's ground), keel and keel-ways (the keel's words), live-layer
    (the pencil plank's hooks, never a replayed seat's), one-site, particulars and plain-words
    (text), phone-window's crew line, B1.8's `withoutScripts` (the planks' list and the drawing's
    box, which the beats don't move), sheet-foot's foot, facts and facts-scan. None reads the
    drawing's pixels, fills, numbers or animations, so none waits.
  - B2.5 reads `/read`'s drawing, which has no beats.
- **M3's copper** leaves out the drawing's lettering, each shown number's box plus 2 px, in both the
  marked read and the unmarked reference. CI found 53 copper pixels in print and 0 locally. CI's
  renderer fringes text with coloured subpixels, which read near copper on paper's white. A rim is
  never on a number, and the contract's "never copper" is about the rim. I chose this over an
  unmarked print reference because print is always the marked still, so no unmarked print exists.
- **B3.1** (`model-landing.spec.ts`): the registration's 2D reference now holds the refusal
  (`holdRefusal`, with `beats: true` so `goto` doesn't wait for a refusal that won't come), instead
  of reading the refused page. Why: B3.1's hand-off read compares that reference with the model's
  frame 1 to the pixel. After the beats, the refused drawing holds its last frame (fill-mode
  `both`), so the seams and the outline are drawn as groups of their own. On a fresh build that is
  18,916 px off the unbeaten drawing at 1440, the same with the beats fast-forwarded or naturally
  ended, and the hand-off read 1440 and 390 x 844 red on it. The drawing the model lands on is the
  server's, as Full shows it before the chunk: the held page, whose control also shows Full, as the
  model's page does.

Run on a fresh build of the sprint head 6e44ba8 plus this round, before B3.1's edit and Pixel's
product fix: `model-landing`, `motion`, `live-layer`, `sheet`, `invariants`, `plan-replay`, `plan`,
`ship-moment`, `model-off`, `model-fallback` and `phone-window` on two workers gave 89 passed, 2
failed. B4.15, B4.24, B3.7, B3.16, B2.3/E12, M3 and the rest passed. The two failures were B3.1
(the edit above) and invariants (the token, Pixel's product fix).


Then on a fresh build of the sprint head 5481166 (Pixel's token fix) plus this round, B3.1's edit
included: invariants' tokens, B4.15, B4.24, B3.1, B3.7, M1 to M6, and both B2.3s passed, 13 of 13.

## Fix round 2: M3's copper in CI's print

CI on 3591037 read 53 copper pixels in print, with the numbers' glyphs already left out. I
reproduced it here with CI's LCD text: an `rgba` `rgb` fontconfig through `FONTCONFIG_FILE`, as in
`.crew/sprint/39/decisions.md` 8. That gives 53 px exactly, in print only, and 0 on screen.

- **Where they are.** `elementFromPoint` at each pixel names page text, never the drawing:
  - the notes' links ("Multimodal document pipelines", "Route on use case…"),
  - the key's values ("First-pass compliance review"),
  - the foot's claims ("92 on the checks alone", "106 sprints merged…"),
  - the contact links (Case studies, Ask AI, Email, LinkedIn, GitHub, Live Studio),
  - the revisions table's "Gate".
  
  In print that text lies inside the drawing's box, and LCD antialiasing gives its glyph edges
  coloured fringes, some within 12 ΔE of `--accent`. There is no copper in the product.
- **The fix.** The copper count reads only the hull's planks: every mapped seat's pixels plus 3 px,
  which is where a rim can be. It still leaves out the numbers' glyphs on them. The unmarked
  reference is counted the same way. The contract's "never copper" is about the rim, so a copper
  rim still reads, and page text near the drawing no longer does.
- **Why not an unmarked print reference.** Print is always the marked still, so there is none.
  Stripping the rim filter would make the reference out of the product's own CSS hook, which a
  black-box read shouldn't depend on.
- **Run:** M3 with the LCD fontconfig, against a build of the sprint head with Pixel's fix: passed.
  Print's copper read 0, unmarked 0.

## Fix round 3: E22's newest plank after the close-out

The close-out's retro seated sprint 108 on 5.0, the counter's edge-on strake. Its 3D seat map
keeps no pixel to press (under `TOO_SMALL`, 60), so E22 read "a click on 5.0, the newest, in full:
no place to press", and the touch drag from it scrolled 0, at 1440 x 900 and 390 x 664. Off passed.

- **The fix** (`ship-moment.spec.ts` `namedSeats`). E22's "newest" is now the newest merged plank
  that maps at least `TOO_SMALL` pixels in both seat maps (3D at rest and 2D) at that window,
  walking the merges back from the newest. That is the newest's own seat whenever it can be
  pressed. The press, the drag and the pencil's choice all use it, and the note names the skipped
  seat. Why: E22's claim is that a visitor's press on a merged plank opens its sprint and a drag
  from it scrolls. Neither can be read on a seat the view shows edge-on. The merges walk the hull a
  seat a sprint, so the rule holds wherever the next one lands, as E22's pencil choice already did.
  The press-to-`/log/<n>`, drag and no-script assertions are unchanged. On 42192a0 it pressed 2.2
  (107) at both windows.
- **Other checks that name the newest by seat.**
  - phone-window's E1 and W10 read the 2D lettering for every seat as the newest, 5.0's leader
    included.
  - hull-replay, ship-moment's G-checks and plan-replay's M-checks name seats under `TOO_SMALL`
    without reading them.
  - B3.7 (`model-landing`) doesn't name the newest's seat.
  
  None needed a change.
- **Run** on a fresh build of 42192a0 plus this: E22 and M1 to M6 passed, 7 of 7.
