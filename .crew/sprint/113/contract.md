# Sprint 113: Gc, the plank drawn by its run (M, Pixel)

Milestone: "Drawing now" (`ROADMAP.md`). Plan: `.crew/sprint/110/plan.md`, "Gc". Iris's rule:
`.crew/sprint/110/direction-iris.md`, "Gc's tally".

## The outcome

A visitor who lands on `/` from 1024 while the crew is at work sees the pencil plank carry one
graphite tick for each step the run has taken, aft of the copper pen, the same tally `/crew`
already draws. As the run moves, Gb's poll adds a tick in the next slot without a reload. At rest
and in down, `/` is exactly today's.

## The first step, read (Atlas, 12 Dec 23:40 UTC)

Production's `/api/crew` at rest after sprint 112 carries `moments` 10 (the site's `MAX_MOMENTS`,
`lib/crew-run.ts:103`), kinds kickoff, contract, pr, ticket, report, verdict, gate and merge, and
`replay` 60 for `/crew`. Sprint 112's replay reached 5 moments 2.3 minutes after kickoff. So a live
run shows 1 to 10 ticks, its first hour climbing and then holding at 10: the tally is the run's
stage early and its "this run is well along" later. That is `/crew`'s `MARKS.max`, so `/` takes
`/crew`'s tally as it is (`lib/hull-layouts.ts` `MARKS`, `tallyOf`, `markX`; `lib/model/stage.ts`'s
marks batch; `components/lines-plan.tsx`'s 2D ticks).

## Checks (Probe writes them failing first; the prefix is Probe's)

1. **Live and open, from 1024:** the pencil plank on `/` carries as many ticks as the answer's
   moments the site keeps (at most 10), each at `/crew`'s slot (`markX`), graphite (`--muted`),
   never copper, aft of the pen. Read in Full (3D) and on the 2D drawing (Off, WebGL refused), at
   1440 × 900, 1366 × 625 and 1024 × 768, on the live fixture and on 5 and 10 moments.
2. **None anywhere else:** 0 ticks on `/` in resting, down, below 1024 (390 × 664, 768 × 1024) and
   on `/read`. The default server's HTML (down) is byte-identical to main's: E23 and B4.20 hold
   unedited.
3. **While you look:** on `page.clock`, an answer with 5 moments then 6 adds one tick in the next
   slot within one poll, the earlier five unmoved; live to resting takes every tick away. No layout
   shift (CLS 0) and no box above the band moves.
4. **Nothing collides:** at every pencil seat (the 22-seat sweep Ga used) no tick sits under the
   pencil number's chip or the pen's words and their leader, and none within 4 px of the dot's
   centre.
5. **The costs:** at most 8 draws a frame (B3.6); 0 frames in the 2 s after rest; the 3D chunk at
   most +500 B gzip over main, raised to +600 B by decision 18 (the milestone keeps 837 B, and Gd
   needs the rest); 0 B of script on `/` outside the chunk (B2.10).

## Kept checks this touches

- `live-layer.spec.ts` **B4.21** reads the canvas within 5 px of the pencil seat, and the live
  fixture has moments, so its ticks (5.4 px below the seam at 1440) reach past it. Either the build
  keeps them within 5 px, or Probe rewrites B4.21's band to the measured reach for ticks only, with
  the number in the PR for Lens. The plank's other differences keep 5 px.
- `crew-hull.spec.ts` (`/crew`'s tally, B4.34 on) stays green unedited: `/crew`'s ticks don't move.
- `home-pen.spec.ts` and `pen-live.spec.ts` (Ga and Gb): the label and leader don't move.
- `model-landing.spec.ts` B3.6 (draws), `plan.spec.ts`, `wash.ts`, the replay and moment specs:
  Fb's replay ends before any tick shows, and the 2D drawing's ticks follow the moment's seat.

## Out of scope

- Marks at rest (Iris cut them: 8.7 against 8.75), and marks below 1024 (2.6 px pitch).
- A tick's shape by moment kind: the count is the stage. Iris may ask for it within the budget.
- Gd (a merge while you look), Lens's nits on Gb unless the build touches the same lines.
