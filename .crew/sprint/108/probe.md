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
   script at most the refusal + 3,000 ms. No infinite animation.
6. **The marked still never runs an animation in the drawing,** from the first frame on: Off
   stored, reduced motion (with WebGL refused, or no script) and print.
7. **The swatch is the one `aria-hidden="true"` element inside each `[data-since]`,** with no text.
   The reads find it that way; a second aria-hidden element in the sentence fails M5.

## The checks, and how each reads the contract

All windows are DPR 1, light. "Settled" is item 3's page. A seat map is `offMap` on that page; seats
mapping fewer than `TOO_SMALL` (60) pixels are named, not read.

| Check | Where | What it asserts |
| --- | --- | --- |
| M1 | Scripts on, WebGL refused, Full. 1440 x 900 and 390 x 664 on the default server, and 1440 x 900 on the one-replayed-seat records (`sinceSite(crew, 1)`, shared with G3 and G6). | Settled until the refusal (no animation in the drawing while it's held). Then animations play: no earlier than the refusal (a frame's slack). Each replayed seat at beat time 0 shows its leaving plank's face: the median within 0.02 OKLab L and 4 ΔE of `--wash-N` for that sprint's wash (`e2e/wash.ts`'s `washesOf`), or `--card-old` for an original. Each replayed seat changes (75% of its pixels more than 16 levels off settled at some sample) and ends at its settled fill. The seats leave in merge order (below). No plank outside the replayed seats leaves its settled fill (E20's 0.02 L, 4 ΔE, opaque) at any sample. Every animation ends by load + 3,600 ms and refusal + 3,000 ms. At load + 3,600 ms in real time the drawing is within 8 levels of settled on all but 1% of covered pixels, and the same with every animation at its end. |
| M2 | No script, 1440 x 900, default server. | M1's reading, with "starts on first paint": the earliest animation's start at most 250 ms after `first-paint`. |
| M3 | 1440 x 900, default server: Off stored; reduced motion with WebGL refused; print (`emulateMedia print`) with WebGL refused. One-replayed-seat records: Off stored. | No animation in the drawing, running or seen, from the first frame to 1.5 s past the mode (Off shown, or the refusal). Against settled, with the drawing's top placed 300 px down in both: at most 1% of covered pixels more than 8 levels off outside the replayed seats' regions (mapped pixels plus 3 px), and inside each replayed seat at least 3% of its mapped pixels and 10 px off. Copper pixels (within 12 ΔE of `--accent`) are no more than settled's. Print: the ground is white on paper and film on screen, so print is read inside the hull's planks against Off's marked drawing (all but 1% within 8 levels). |
| M4 | WebGL on, 1440 x 900: Full to `data-moment` done, and Calm stored to rest. | No animation in the drawing from the first frame to 500 ms past done, and the model came up. Green on main by design: it guards that the 2D never plays under the model. |
| M5 | `/` at 1024 x 768 and 1440 x 900 (the key's caption), 390 x 664 and 320 x 568 (the crew line), WebGL refused; 320 x 568 with no script; `/read` at 390 x 844. | One `[data-since]` shown. It has one aria-hidden element, with no text, shown, 18 x 11 within 0.5 px. It comes before the count's text node in the DOM, its right edge at or left of the count's first glyph, on that glyph's line. At least 10% of its box is painted more than 32 levels off the page's ground. The sentence's words are the oracle's (`shipOf().since`). Its lines, counted from its text, are the same with the swatch shown and with it `display: none`, and on the crew line one line within 51 characters. At 1440 the key's week rows are the oracle's. |
| M6 | Both modes. | `/`'s decoded script bytes over a 404's are 2,039 B with WebGL refused and with Off stored, read on the base by this check. E23's HTML budget is G7's, unedited. At 1440 x 900 and 1366 x 625 with WebGL refused, E5's boxes above the band are the same before the refusal (held), 1 s into the beats, after them, and with the swatch hidden. CLS is 0 from load through the beats. At 1440 x 900 (4x CPU, WebGL refused) the LCP element is text outside the drawing, with no url. |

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

## Kept checks the change may turn red (before the build)

These read `/`'s 2D drawing's pixels or fills, or the sentence's box or width, with WebGL refused,
no script, Off, reduced motion or print. A read that lands within 3.4 s of load with WebGL refused
or no script now lands mid-beats. A read in Off, with reduced motion or in print now sees the rims.
Each one that turns red waits for the beats to end, or masks the rims, with the reason. I'll confirm
the list on Pixel's first build and update this section.

**Red, or red unless the read waits:**

- **B1.8** (`plan.spec.ts`). Its WebGL-refused page (`offPage`) compares the drawing's pixels across
  scrolls from about 2 s after load, which is mid-beats. Its print count of shown `[data-plank]`
  must stay 22.
- **B1.4 / E10** (`plan.spec.ts`). At 1440 x 900 in Off, with WebGL refused and in print, each
  seated plank's computed `fill` is its wash's colour. Red if the rims or beats change the path's
  own `fill`; green if they ride added elements, `opacity` or `transform`. The WebGL-refused read
  is right after load, so it is mid-beats.
- **E11, E13's Off half, E15** (`plan.spec.ts`, through `e2e/wash.ts`). These read plank fills and
  numbers' ink with WebGL refused or Off. In Off the rims change each replayed plank's own pixels.
  E11's medians are 1 px in from the seams, and the rim 2 px in may take a thin plank's whole inset
  at 390, as Fb's rims did on the 3D (B1.8's E11 at 390, sprint 107).
- **E22** (`ship-moment.spec.ts`). It presses a plank's middle in Off, found by `offMap`. In Off the
  rims are no-seat pixels in the map, so a thin plank can drop under the map's inset. The press
  still lands inside the plank.
- **The lettering and contrast reads with WebGL refused** (`window.spec.ts` W-checks,
  `phone-window.spec.ts`, `tablet-window.spec.ts`, `particulars.spec.ts` P13, `sheet-foot.spec.ts`,
  `plan.spec.ts` C9 and B1.4's legibility): the numbers' ink and boxes read soon after load, while
  the replayed seats' numbers are hidden or inking.
- **The "nothing animates" reads on `/` with WebGL refused or no script:** `live-layer.spec.ts`
  (B4.x, "Nothing animates: at load, 2 s later"), `window.spec.ts`'s `watchSheet` (every animation
  outside `[data-model]`), and `invariants.spec.ts` (which skips `/`, so it holds). Red if they open
  `/` with WebGL refused, since the beats are animations in the drawing.

**Green, and why:**

- **F4 and F5** (`phone-ship.spec.ts`): the swatch adds no text, so the words hold. The lines hold
  if Forge meets M5.
- **G1 to G7, E19 to E22's Full half, B3.x:** Full with WebGL. M4 guards that the 2D never plays
  there.
- **`cards.spec.ts`'s reduced-motion "no animation":** Calm with WebGL in CI, and reduced motion
  never plays the beats.

## Shards and time

`plan-replay.spec.ts` sorts after `particulars.spec.ts`, so it lands in shard 4, which took 17:47
on main's last green run (48888560254; shard 2 20:06, cap 30). Its six tests move each shard's
boundary by about one or two tests. The time measured on the base is below, after the first run.
