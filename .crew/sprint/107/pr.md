## Sprint 107: the week, replayed (Fb)

**Goal:** once the hull settles, every plank laid since the caption's date lifts out, the hull
stands open, and the new planks go back in merge order. Chosen by the crew (the roadmap's milestone
"Rebuilt since you looked", sprint Fb), not the owner.

**Size:** M. Probe wrote the checks before the build, Pixel built the replay, and Iris read the
running build twice.

**Contract:** `.crew/sprint/107/contract.md`. Decisions: `.crew/sprint/107/decisions.md`. Checks
and readings: `.crew/sprint/107/probe.md`. Iris: `iris.md` (early, changes) and `iris-2.md` (ship).

### What a visitor sees

- **In Full on `/`:** the loft plays with each replayed seat rewound to the plank it held at the
  base (30 Nov). On the settled frame, 16 ms after it, the 21 planks since then turn pencil and
  lift out in a ripple, oldest first, about 7 in the air at once, each number riding its plank; by
  900 ms they're gone. The hull stands open 300 ms, its inside showing through the holes. The new
  planks come back in merge order, wash to their week and ink their numbers, the last within 1.6 s.
  Done at 2.8 s, on the settled frame, with no rim.
- **Calm, reduced motion, a loft nobody saw, and a replay too slow to play** (six frames over
  33.4 ms at 1x, the loft's ladder) end on the settled hull with each replayed plank rimmed in
  pencil (`data-marked`). Off and refused WebGL keep today's 2D drawing until Fc.
- Ec's one-plank moment is the case of one, on the same clock.

### Results

- **G1 to G7 and E22** (`e2e/ship-moment.spec.ts`, oracle in `e2e/moment.ts`, independent of
  `lib/`): G1, G2, G3, G4 and G6 were red on main's code for the contract's reasons and pass on the
  build. G5 and G7 can't be red on main (main ends settled; G7 is a budget). G4's refit: 592 ms at
  1 seat, 1,408 at 21, 1,456 at 22, against 1,600.
- **Mutant:** the ripple reversed turns G3 red on its first-to-last spread (-35 frames at 1440, -36
  at 390).
- **Kept home and model specs** run whole on the head: all green after the amendments below.
- **Costs:** the chunk 178,427 → 179,720 B gzip (+1,293 against +6,144); `/` +3 B gzip, the early
  site's `/` +2 B (E23's +256); at most 5 draws and 27,019 triangles a frame while playing at 1440.
- **Iris:** ship, 9.1 at 1440 (her canvas 9.1, c502394 8.75), 9.0 dark, 8.7 at 390, marked still
  8.7; better than production, which plays one plank. axe clean at 1440 and 390 in Full and Calm.
- `pnpm verify` passes on the integrated tree.
- **Fix round 1** (decision 10): CI on the close-out head found B3.14 (forced colours mid-replay; product, fixed) and three checks reading mid-replay, and shard 4 at its 30-minute cap. G3 and G4 now live in `e2e/hull-replay.spec.ts`; local shard times 19.8 and 19.6 min.

### For Lens: checks retired or changed in meaning

- **E19's start at the loft's 92%** (`START_E`, `START_MS`): the replay starts on the settled frame
  for every count, by the roadmap's rule (decision 1). G2 checks the new start.
- **E20's "hidden until 0.8 of the moment"** becomes "hidden while covered": there is no single
  moment share with 21 planks. Iris's 3.1 and 3.5 are read per seat in G3.
- **E21's "a loft that gave up never plays"**: it now plays on the settled frame or ends marked,
  the roadmap's Fb and Ed's gap 3.
- **Kept checks that read rest in Full** (B3.1, B3.6, B3.7, B3.11, B3.15, B1.8's Full reads,
  phone-window's E1, B3.16 and W4) wait for `data-moment` to leave waiting/playing; assertions
  unchanged (decisions 5 and 15). **B4.21** instead reads its images, chip, draws and triangles on
  the settled frame before the replay, and its stillness on a reload (fix round 1); G7 reads the
  replay's frames with the live tip (fix round 3, decision 14).
- **B1.8's colour reads and `plankMap`** open on the hull after a played replay: the rim doesn't
  change the washes (decision 7).
- **G3's leaving order** allows 9 frames against its predecessor, plus the spread (decision 6).

- **Fix round 2** (decision 12): Lens's two Important findings fixed and checked: blocked storage no
  longer rims a played replay (a G5 case, red on 1a9da83, green on d381a2f), and G3 reads untouched
  planks at 390 again on the one-since records. Its three nits were taken too.

### Fix round 3

Lens on 5fce661 and 60b198e: one Important finding, no check read the replay with the live copper
tip. Decision 13 held the PR rather than cut the live replay; this run takes it (decision 14). G7's
clocked loop now opens the live fixture at 1440 × 900: 6 or 7 draws a frame while playing against
8, peak 26,373 triangles within the level plus the tip, `done` reached, its done frame 0.1% off the
default's (limit 5%). A mutant drawing the tip twice turns G7 red at 9 draws. Lens's three nits are
taken: the one-since fixture replays one seat on a PR head (G4: 592 ms), the stray doc block is
gone, and the long comments are reflowed (comments only; built chunks byte-identical).
`pnpm verify` passes on the integrated tree; the touched specs pass locally (16 of 16, 10.4 min).

CI on b1c7728 then failed two kept checks that read `/` "at rest" mid-replay on a loaded runner:
B3.16 and W4 (decision 15). Probe reproduced both under load and gave them decision 5's wait for
`data-moment` to leave waiting/playing, assertions unchanged. Under the same load the old checks
went 2 of 6 red and the fixed ones 6 of 6 green.

### Decisions

- One order for leaving and refit: the merge order of the planks going in (decision 1).
- The server's hooks stay on `main > [data-plan]` in compressed runs, because React's Flight rows
  made the full lists cost +904 B gzip (decision 2).
- The sentence's swatch legend waits for Fc (decision 1).

### Not verified

A real GPU, phone, Safari or Firefox (SwiftShader only, on Playwright's clock: real-time SwiftShader
always ends on the marked still); the replay beside a live pencil plank; 1024 × 768, forced colours
and print.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvagz2E4t1w6gEL6FcV
