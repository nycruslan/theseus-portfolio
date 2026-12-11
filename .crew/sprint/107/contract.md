# Fb's contract: the week, replayed (Atlas, sprint 107)

**The outcome.** A visitor who opens `/` in Full watches the crew's recent work happen to the ship
once the hull settles. Every plank laid since the sentence's date lifts out in pencil in a ripple
and drifts astern. For a beat the hull stands open, its inside showing through the gaps. Then the
new planks go back in merge order, each inking its number as it seats. Whoever doesn't see it move
(Calm, reduced motion, a loft too slow to play) ends on the still hull with those planks rimmed in
pencil, under the sentence Fa printed. Ec's one-plank swap is the case of one.

The milestone is "Rebuilt since you looked" (`ROADMAP.md`). The direction is Iris's canvas
(https://claude.ai/artifact/BqrwiwAP9vFdbmSVHCYR21; `.crew/sprint/105/direction-iris.md`, calls 3
and 4, the ripple amendment, and "What holds the replay at 9.1"). The plan is Quill's
(`.crew/sprint/105/plan.md`, "Fb"). The base and the count are Fa's (`.crew/sprint/106/contract.md`,
"The rule"; decision 3 there).

## The rule (the page and Probe's oracle, word for word)

- **The replayed seats** are the seats whose plank aboard merged on or after the base: the planks
  Fa's count counts, the undated newest included, the pencil's seat never. Their number is the
  sentence's `data-count`.
- **The order** is the merge order of the planks going in (by `merge.json`'s time, the undated
  newest last). The planks leave in the same order: oldest first.
- **Each seat's leaving plank** is the plank that held it at the base: `seatPlanks` over the merged
  sprints before the base Monday, or "original" where no merged sprint held it.
- **No rimmed plank and no moving plank is outside the replayed seats.**

## The hooks (the interface Probe and Pixel share)

On `[data-model]`, in Full on `/`:
- `data-moment` stays `waiting | playing | done`.
- `data-moment-in` becomes the replayed sprints, space-separated, in the order; `data-moment-out`
  the leaving planks, aligned with it (a sprint number or `original`). With one replayed seat they
  read exactly as today.
- `data-marked`, the replayed sprints in the order, is present only while the marked still shows,
  and absent after a played replay.

Where the server must tell the chunk more than today (the seats and their leaving planks), it says
so on the 2D drawing's existing elements, inside E23's +256 B, and Pixel records the attributes in
`decisions.md`.

## The beats (Iris's call 3, with the roadmap's cap)

1. **Rewound.** While the loft plays, every replayed seat shows its leaving plank and number (Ec's
   rewind, for each seat).
2. **Starts on the settled frame,** not the loft's clock: never before the loft's last frame, and
   within 200 ms of it. A loft that gives up for the still frame still settles, so it plays too.
3. **Out, a ripple oldest first:** each leaving plank turns pencil in its seat, lifts and drifts
   astern with its own number riding it, and fades. The out phase ends by 900 ms whatever the count.
   A lifting plank shows only its outer face (Iris: no dark slab of back face over the sheer).
4. **Open, about 300 ms:** every replayed seat is a hole showing the hull's inside face, unlit, in
   the yard's grammar (`lib/model/ships.ts`), never a flat fill on the plank.
5. **Refit, in the order:** each new plank comes in in pencil, seats, washes to its week and inks its
   number. From the first new plank's start to the last one inked is at most 1.6 s whatever the
   count. No number stands on a moving plank that isn't its own.
6. **Done** on the settled frame, with no rim: the visitor just watched it.

## The marked still (Iris's call 4, the 3D's share)

Calm, reduced motion, and a replay whose own frames run too slow to play (Pixel's rule, by the
loft's ladder, written in `decisions.md`) end on the settled hull with each replayed plank rimmed:
pencil, about 1.5 px wide and 2 px inside its seams, drawn in the card's shader from the plank's own
box. Never copper. Off and refused WebGL keep today's 2D drawing until Fc.

## The checks (as a visitor notices them)

- **G1. It names the week.** On the default server, the live and resting fixtures and the
  one-replayed-seat fixture, `data-moment-in` and `data-moment-out` equal the rule's oracle (Probe's,
  in `e2e/`, independent of `lib/`), and their length equals the sentence's `data-count`.
- **G2. It starts on the settled frame and plays once.** On Playwright's clock at 1440 × 900:
  `waiting` through the loft, `playing` within 200 ms after its last frame and never before it,
  `done` by 900 + 300 + 1,600 ms + 200 ms of slack after that, and never again on that page (E19's
  wheel, resize, theme, focus and 768 crossings, kept).
- **G3. Only the replayed seats move, in the order.** At 1440 × 900 and 390 × 664, every plank
  outside the replayed seats keeps its settled fill through the replay (E20's tolerances, kept). Each
  replayed seat's pixels change, the seats start leaving in the order, and the first refit starts
  only after the last leaving plank is gone.
- **G4. The refit is capped.** From the first new plank's start to the last seat's settled pixels
  is at most 1.6 s, on fixtures with 1, the default server's count and 22 replayed seats.
- **G5. Done is the settled frame.** At `done` the canvas matches a settled open (E20's levels) and
  `data-marked` is absent.
- **G6. Nobody misses it.** Calm, reduced motion and the stalled loft (E21's 40 ms frames) end
  `done` with `data-marked` equal to `data-moment-in`, never `playing` for Calm or reduced motion;
  the marked frame differs from an unmarked settled open only inside the replayed seats, and inside
  each of them. The sentence is shown. A reload of the tab after a played replay opens `done`.
- **G7. It costs no more.** E23 kept: no script on `/` outside the chunk (B2.10's bytes), `/`'s HTML
  within +256 B gzip, CLS 0, no box above the band moves at 1440 × 900 or 1366 × 625, at most 8 draws
  a frame (B3.6) while playing. The chunk grows at most 6 KB gzip, under its 250,000 B cap.

## Rewrites and retirements

- `e2e/ship-moment.spec.ts` (with `e2e/moment.ts`): E18 to E21 become G1 to G6, keeping every
  assertion that still describes the visitor's view. **E21's stalled-loft clause changes meaning:**
  a loft that gives up no longer ends `done` unplayed; it plays on the settled frame or ends marked.
  That's the roadmap's "Fb" and Ed's gap 3, for Lens to accept with this reason. E19's start at the
  loft's 92% is retired: the replay starts on the settled frame by the roadmap's rule.
- E22 (presses) and E23 (costs) stay as written.
- Before the build, Probe lists every kept check that reads `data-moment*`, the moment's timing or
  the settled frame's numbers (`grep -rn "data-moment\|MOMENT_\|moment" e2e/`), and names each red
  the change makes.

## Budgets

The plan's: 0 B of script on `/` outside the chunk, the chunk +6 KB gzip at most, `/`'s HTML within
E23's +256 B, CLS 0, the LCP element text, at most 8 draws a frame, 30 fps on phones. Shard 2's time
is read before the label (`.crew/STATE.md`).

## Out of scope

- The 2D drawing's beats and marks, Off, refused WebGL and print (Fc).
- The sentence's inline swatch legend (Fc, with the 2D marks).
- `theseus:seen` and the returning visitor's words (Fd).
- A skip control or a press that skips (cut, `.crew/sprint/105/decisions.md` 4).
- Every box outside the band, and the phone layout Fa shipped.
