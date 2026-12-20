# Sprint 121: the checks, and what they re-record (Probe, for Lens)

The contract's checks are Q1 to Q8 (prefix Q, unused in `e2e/` before). They are four new tests in
`e2e/laid-open-motion.spec.ts`, so the suite goes from 596 to 600 (150 × 4). The hooks are
`interface.md`'s: proposed by Probe, approved by Atlas (decision 4), agreed by Pixel, and changed by
Iris's two rulings (decision 5: the walk is a cut; Full below 1024 fades).

## How the checks read the motion

- **On Playwright's clock, one 16 ms frame at a time.** Each frame is read for the shown faces with
  their opacity (the product of computed `opacity` from the face up to `main`), focus, the address,
  the history entry, `scrollY`, and `[data-model]`'s `data-unloft`, `data-unloft-n` and
  `data-proud`. An init script logs every hook value with the clock's time. The canvas is shot
  alone each frame, so no read races a frame on a loaded SwiftShader.
- **The shot keeps focus** (`canvasShot`). moment.ts's `canvasAlone` hides everything with
  `visibility: hidden`, which blurs the focused element. The first run on main read focus "body"
  after every shot. `canvasShot` clips everything but the canvas and its holders instead
  (`clip-path: inset(50%)`, every pseudo-element too, so the veil is gone). Opacity was not used,
  since it would start the face's own fade transition.
- **A Full page at rest with nothing to replay** is a tab whose replay played (`playedThisVisit`),
  which opens settled.
- **A press on a plank** is aimed where the 3D picks a seat with a face. A 16 × 10 grid is hovered
  over the band, reading `data-pick` (sprint 120's lesson: the settled 3D doesn't lie on the 2D).
- **"Moving" is a plank on its way:** a frame with more than 20 pixels off the per-pixel blend
  between the two end frames (closed and open, or open and closed), by more than 16 levels at the
  segment's nearest point.
  - A fade, Iris's film (the hull mixed 0.55 toward the ground over 240 ms, Pixel's note), a cut and
    the seat emptying in place are all blends, so none of them counts.
  - A travelling plank paints pixels that are neither end's.
  - A first draft counted frames that changed against the frame before, which the film would have
    passed for motion.
  - On the contract mutant (the whole hull rocking over 700 ms), the frame-to-frame count read 44 of
    57 frames moving.
- **"The frame from before"** is the suite's usual tolerance: at most 1% of the covered pixels past
  8 levels (G5's and G6's).
- **The fade** (Q3, since decision 8 and Iris's must 5) is the words in sequence, read two ways,
  and either passes.
  - **By the clock:** each bound takes one 16 ms frame of slack.
    - Open: the face is at most 0.05 opaque on every frame before 112 ms, passes through 0.05 to
      0.95, and is wholly opaque from 184 to 232 ms.
    - Close: the face is opaque in the press's task, passes through 0.05 to 0.95, and is at most
      0.05 by 96 ms.
  - **As declared:** an opacity animation on the face (`getAnimations()`, its delay, duration and
    keyframe offsets), leaving its first value at 120 ms and reaching 1 at 200 ms (open), or
    reaching 0 at 80 ms (close), each to 20 ms. CSS and Web Animations run on the document's
    timeline, which Playwright's clock doesn't hold.
  - Pixel's build holds its Web Animations paused and sets their time on its own frames, so the
    clock reads them.
- **The canvas in a fade cuts at most once each way,** on a frame within 32 ms of 100 ms. "A cut"
  is a frame whose canvas differs from the frame before on more than 20 pixels, so no plank can
  travel. The close must end on the frame from before the open.
- **Seat regions** (Q5) come from `restMap`: three Calm loads painted by `data-wash`.

## Where each check lives

| Check | Test | What it reads |
|---|---|---|
| Q1 | "Q1 the unloft, Q2 the put-back and Q7 the walk" | Full at 1440 × 900 and 1024 × 768: a press on a plank with a face (and at 1440 the door's Enter). Something visible within 100 ms; at least 8 moving frames; by 900 ms that face alone is shown, opacity 1 and focused at `/#N`, with the record's words (X1's oracle); `data-unloft` "out" for N, then gone; at most 8 draws a frame (B3.6) |
| Q2 | the same test | Escape (1024), Back (1440), and Put it back after the walk (1440). By 700 ms: no face, the canvas back to the frame from before the open, focus on the door, the entry from before the open. At least 4 moving frames on the way home; `data-unloft` "home" for N, then gone |
| Q7 | the same test | At 1440 ← from the door's face, then ←, ← and → 3 frames apart: the face walked to, alone, opaque and focused; no `data-unloft` set (a cut, decision 5); no frame drawn from 100 ms after the last key; at most 8 draws a frame |
| Q3 | "Q3 Calm, reduced motion, Full below 1024 and Off" | The door's Enter, then Put it back, with Calm stored at 1440 × 900, with reduced motion at 1024 × 768, and in Full at 390 × 664 (decision 5). The open shows the face in the press's task and its words come in over 120 to 200 ms. The close takes them out by 80 ms, and the face is gone by 200, with focus on the door at `/`. The canvas cuts at most once each way, at about 100 ms, and ends as before the open. `data-unloft` "fade" set, then gone. Off stored and WebGL refused at 1440 × 900 stay cuts: opacity 1 at the first frame, gone at the first frame, no hook set |
| Q4 | retired (decision 8) | See "Retired" below |
| Q5 | "Q5 the open seat (Q4 … retired …)" | Q4's stillness clause, kept: the pointer over the door's plank's seat and away leaves the rest frame (1%), and no frame is drawn for 2 s. Then: The door's face open, 1200 ms on, the canvas alone (no veil). At least half the seat's own mapped pixels are neither the closed frame's colour nor that colour filmed (0.55 toward `--background` as painted). Every opaque pixel more than 6 px from the seat and outside the face's box grown 8 px (where the landed plank lies flat in the strake column) is the closed frame filmed, to 16 levels, on all but 1%. `data-proud` is unset, and the hull's boxed number is N's alone (X1's `seatRead`). The seat's colours (Fc's inside, `#8c9491` light) are Iris's to judge |
| Q6 | "Q6 the moment first and Q8 a face above the window" | Full at 1440 × 900 on a first visit, the door clicked 10 frames into the replay. No face before `data-moment` is done; `data-unloft` first set at or after done; the face shown, opaque and focused within 900 ms of done. `playing` and `done` fall within one frame of an unpressed first visit's |
| Q8 | the same test | Full at 1024 × 768, scrolled so the band's top (where the faces lie) is 60 px above the window. A press on a plank with a face, 1.5 s on: the face wholly in the window under the 52 px bar; every scroll event at most the start (only up); no layout shift at all (raw entries, input or not); no navigation |

Budgets not in a Q test: the chunk is G7's and B4.23's, re-recorded below. `/`'s HTML is E23's,
unedited. Script outside the chunk is B2.10's, unedited. Paint is B3.6's 8 draws, read inside Q1
and Q7, and G7's CLS. INP on the slow profile is B3.9's, unedited.

## Retired, for Lens

- **Q4, the proud cue** (contract check 4). Decision 8 cut the cue for the chunk's budget, and it
  moves to the follow-ups. The contract's cut order put it last before the sprint's core. Gone:
  - `data-proud` set to the plank under the pointer, the canvas changing within 10 px of its seat
    only, and unset when the pointer leaves;
  - the same with keyboard focus on the door (decision 4), and undone by a blur.

  The hook leaves interface.md. The behaviour isn't built, so nothing is left to check.
- **Kept from Q4:** its stillness clause, folded into Q5's test. The pointer over a plank and away
  leaves the rest frame and draws no frame for 2 s. No kept read on `/` hovers the hull and then
  counts frames: B3.6's "still at rest" takes no input, and the Z checks hover only to aim. With
  today's hover ink (Iris, direction.md 6), a hover that left a frame loop running would pass
  every other check.
- **The suite's count is unchanged** (600): Q5's test keeps its place. Its title now starts "Q5",
  so CI lists it under the new name.

## Red on main

These are main's product code (a scratch build of f971967's tree under 0c3e353, `next start` on its
own port) under this branch's `e2e/` (`PLAYWRIGHT_BASE_URL`). Every Q test is red there, for the
reasons below.
- **Q1:** 0 moving frames of 57 (the open is a cut); `data-unloft` is never set.
- **Q2:** 0 moving frames on the way home; `data-unloft` "home" is never set. The end state already
  holds on main (no face, the frame from before, focus on the door, the entry), as it should.
- **Q7:** green on main. A cut is what Iris ruled (decision 5), and main's walk is a cut. It guards
  the build against a walk that replays the unloft or stacks motions. It bites: on the contract
  mutant (which ran a crude unloft on every `hashchange`) ← set `data-unloft` "out" and drew 38
  frames past 100 ms.
- **Q3:** Calm and reduced motion open at opacity 1 in the press's task, with nothing declared, and
  close with the face gone at once. `data-unloft` "fade" is never set. Off and WebGL refused pass
  (cuts, as today), which is the guard half of check 3.
- **Q4:** retired (above). On main it read `data-proud` never set; its kept stillness clause passes
  on main, as it should.
- **Q5:** 0 of the seat's 4,105 pixels change when its face opens (on main the 3D draws no open
  seat or film; only the CSS veil covers it), so the canvas is neither emptied nor filmed.
- **Q6:** the door clicked during the replay opens face 120 at once, while `data-moment` is still
  `playing`. On main the replay's times match the unpressed visit's (2,416 and 5,216 ms after
  landed), so that clause is the guard half.
- **Q8:** the press opens 111's face with its top at −58.8 px and `scrollY` unmoved at 517. Main
  never reveals on the hull's own press (sprint 120's rule 5).

## The contract mutant: kept checks the build will meet

The mutant was a scratch copy of 0c3e353 with a crude unloft in `lib/model/mount.ts`
(`.crew/sprint/121/`'s scratch only, not committed). On every `hashchange` with the chunk, Full
drew 700 ms (open) or 500 ms (close) of frames moving the hull and set `data-unloft`, and Calm
faded the face over 200 ms by a Web Animation. The run used the unedited kept checks the plan's
"Touches" names, plus X2 (E22) and X7 (V1), with `PLAYWRIGHT_PREBUILT=1` and 2 workers.
- **Green (16):** B3.6, G2, G5, G6, E22 (X2), B4.21, W6, W11, J7, B3.16, B3.23, X1, X3, X4, X5 and
  V1 (X7).
- **Red (1): G7.** The Hb2 clause: +882 B over Hb1's 185,043 against 768. The mutant's crude code
  added 203 B to main's 185,722.
- **Red by arithmetic: B4.23** (not in the run's list, since the plan doesn't name it; Pixel found
  it). Its two clauses leave 96 B on main (4,768 of 4,864 over the milestone's base; 911 of 1,007
  over Gd's), so any Hc build over 96 B turns them red.

### Re-recorded for Hc's share (G7 and B4.23; decision 10)

The contract gave Hc "at most the 2.3 KB gzip -9 left of the milestone's 3 KB (G7's H clause)",
that is 3,072 − (185,722 − 184,984) = 2,334 B. Decisions 10 to 14 let Hc ship the unloft whole at its
measured size instead. So every clause is pinned to the measured figure on Pixel's final head, not
to a round share.
- **The base:** G7's own read on main is 185,722 B (CI run 50516190809 on f971967, job
  155871109487, the "G7 chunk" annotation).
- **Hc's chunk:** 189,584 B gzip -9 on pixel/121 0687aa3, decision 14's head, which is +3,862 B.
  The figure is G7's and B4.23's own read in this suite (see "Decision 14" below), and Pixel's
  figure agrees. Its history:
  - +3,650 on 4576cee (189,372);
  - +3,686 on 74bd6ba (189,408, decision 11), after 36 B for Pixel's two fixes;
  - +3,782 on 7f6fee1, after the 96 B that Lens's three Importants cost (decision 12);
  - +3,827 on 9a09acb, after fix round 2's 45 B: 39 B for the card's film in sRGB (Lens's nit) and
    about 6 B for the held press's reveal (decision 13);
  - +3,862 on 0687aa3, after the 35 B of decision 14's scope cut (a face with no seat opens as a
    cut under the film).

  If Pixel's head moves again, re-read it with G7 and re-pin `HC_CHUNK` and `HC_SHARE`.
- **G7 (`ship-moment.spec.ts`):**
  - `HC_CHUNK = 189_584`, so `HC_CHUNK_SHARE` is 3,862.
  - The per-sprint pin moves from Hb2's (+768 over Hb1's 185,043) to Hc's (+3,862 over Hb2's
    185,722), as Hb2's replaced Hb1's.
  - `CHUNK_BUDGET` (Fb's 6 KB) and `GA_BUDGET` (the G milestone's) each add Hc's share, as they
    took Hb2's. On 0687aa3 they leave 217 B and 286 B, the slack they had on main.
  - The H milestone's clause over Ha's 184,984 B becomes what Hb1, Hb2 and Hc spent, +4,600 B. It
    was Hb1's 256 + Hb2's 768, and the plan's budget was 3,072. Decisions 10 to 14 record the overrun
    of 1,528 B. G7's title now says what this clause checks. It read "since Hb1 the chunk grows at
    most 256 B over Ha's", Lens's stale-title nit.
- **B4.23 (`live-layer.spec.ts`):** `MILESTONE_BUDGET` and `GD_BUDGET` each add `HC_SHARE`, the same
  3,862 B. Each leaves the 96 B it had on main.
- **Weakening note for Lens:** the `expect(` counts are unchanged, and every bound is the measured
  chunk plus the slack it had on main. A byte more on the chunk turns the per-sprint pin red. The
  250,000 B cap is unedited.

### At risk on the build (not reachable with the mutant)

- **X5's Z3 and E22's X2 "shown within 100 ms"** read the face's `checkVisibility()`, not its
  opacity. The mutant showed the face at once. If Pixel's build holds `:target` back until the
  plank lands, they turn red. Interface.md says the face is shown from the press's task; Pixel's
  note (2) keeps the address moving in the press's task.
- **G2, G5 and G6 with a held press (Q6):** none of them presses during the moment, so a hold can't
  reach them. Q6 reads the timing against an unpressed visit itself.
- **B4.21 and B3.6's stillness:** the proud cue is cut (decision 8), so nothing new draws on hover
  or focus.

## The suite's count and shards

- **The count goes from 596 to 600 (150 × 4).** `laid-open-motion` sorts just before `laid-open`,
  in shard 2.
- **What moves** (`--list --shard=k/4` with `PLAYWRIGHT_PREBUILT=1`, diffed against 0c3e353's
  `e2e/`):
  - shard 1 is unchanged (150 tests);
  - shard 2 gains Q1 to Q8's four tests and gives two T30 tests (`log-record-labels.spec.ts`) to
    shard 3 (148 to 150);
  - shard 3 goes from 154 to 156;
  - shard 4 is unchanged (144).
- **Shard times on main (f971967, run 50516190809):** shard 2 was 25.2 minutes and shard 3 26.3.
  Shards 1 and 4 were cancelled at the 30-minute cap, which is CI's shard cap, Owner chores #204,
  out of scope here.
- **The new tests' time,** measured on main's build on this machine with 2 workers and a builder's
  load beside them:
  - Q1: 1.5 minutes;
  - Q3: about 1 minute;
  - Q6: 2.2 minutes;
  - Q5 (with Q4's stillness clause): under 1 minute on main.

  On a build that moves, Q1 shoots about 300 frames, so expect about 3 minutes. That is about 7
  test-minutes, or 3.5 minutes on shard 2's two workers. Shard 2 comes to about 29 minutes.
- **Read shard 2's time on the build's first CI run.** If it passes the cap, the first to cut is Q1
  at 1024 × 768 (its press and Escape, about 40 s), then Q6's unpressed reference (about 45 s),
  which can become a constant pinned from main's read: playing 2,416 ms and done 5,216 ms after
  landed.

## On Pixel's head (decisions 8 to 11)

I ran this branch's `e2e/` on pixel/121 74bd6ba: a scratch build, `PLAYWRIGHT_PREBUILT=1` on its own
port, 2 workers. 7932be4 adds only Pixel's memory, so the run stands for it. Result: 6 passed in
5.2 minutes.
- **Q1, Q2 and Q7 pass.**
  - Q1: the press is answered at 16 ms. At 1440 × 900, 40 or more of 57 frames have more than 20
    pixels off the blend (up to 4,881 pixels).
  - Q2: about 30 frames on the way home, and the end frame is 0 pixels off the frame from before
    the open.
  - Q7: no `data-unloft` set and no frame late.
- **Q3 passes.** In Calm at 1440 and with reduced motion at 1024, the canvas cuts once each way, at
  112 ms and 128 ms. At 390 the canvas doesn't change. Off and WebGL refused stay cuts.
- **Q5 passes.** All 4,105 of the seat's pixels are emptied, and 3 of 112,597 pixels elsewhere are
  off the filmed closed frame. Q4's kept stillness clause passes too.
- **Q6 and Q8 pass.** Playing and done fall at 2,416 and 5,216 ms after landed, pressed or not.
  `data-unloft` is set at 5,248 ms, after done.
- **G7 and B4.23 pass,** at 189,408 B.

Fixes in the checks since Pixel's first runs on 4576cee:
- **Q3 is rewritten to Iris's must 5** (decision 8). Its old close window was "falling over 120 to
  320 ms", and a declared read can't tell an animation the chunk runs both ways.
- **Q3, Q1 and Q5 wait out the canvas's own CSS animations in real time before the shot taken
  before a press** (`canvasStill`). Reduced motion's 240 ms canvas fade-in (app/globals.css) runs
  on the document's timeline, which Playwright's clock doesn't hold. On 4576cee it moved 18,726
  pixels on Q3's first six frames at 1024 (Pixel's read).
- **Q5's red on 4576cee was the build's:** 7,250 of 112,597 pixels were off the film, which Pixel
  had mixed linearly. 74bd6ba mixes it in sRGB again.

## Fix round 1 (decision 12, Lens on ac96fa8)

**Re-pinned:** G7 and B4.23 read 189,504 B on pixel/121 7f6fee1, which is +3,782 over 185,722 (the
budget section above).

**Three of Pixel's five reproductions became lasting clauses.** Each sits inside an existing test,
so the suite stays at 600. Each is red on 74bd6ba's code (ac96fa8's product code), on its own
clause only, and green on 7f6fee1.

| Finding | Where | Red on 74bd6ba |
|---|---|---|
| Important 1, a lost context | Q1's test at 1024 × 768, after Escape: `run.lose()`, then the door's click must show the face at once (opaque at the first frame, `/#N`, no `data-unloft`), and Escape must close it | the press is held and nothing opens |
| Important 2, the key's swatches | Q5's test: `--wash-lit-0` to `-3` on the ship key equal at rest and with the face open | `#ededea #cfd7d2 #c3c9c6` at rest, `#eaeeeb #dee6e2 #d9e0dd` open (the filmed canvas) |
| Important 3, Back in the loft | Q6's test, a third first-visit page: `#117` set during `lofting`, then Back. Once the replay is done, no face is shown, inert or fading, and no `data-unloft` is set. The door then opens 120 (opaque and focused) and Escape closes it, with focus on the door | the face is left inert, with `data-unloft` stuck |
| Nit 1, Forward | Q1's test at 1440 × 900, after the Back: Forward must reopen the face as a cut (opaque at the first frame, no `data-unloft`); a Back then puts it home again | Forward runs a motion |

**Not kept: nit 2, a held press surviving a resize.** It would need a fourth replay on the clock
inside Q6's test, about 45 s on shard 2, which is already near its cap, for a nit. Pixel's
`lens2.mjs` reproduces it.

**Cost:** Q6's test gains one first-visit page (a loft and a replay on the clock, about 45 s). Q1's
and Q5's tests gain under 5 s each.

**The run on 7f6fee1:** this branch's `e2e/` on a scratch build, `PLAYWRIGHT_PREBUILT=1`, port 3377,
2 workers: the four Q tests, G7 and B4.23, 6 passed. G7 read 189,504 B (+11,077 over main's
178,427, against a budget of +11,294).

## Fix round 2 (decision 13, Lens on acdb572)

**Re-pinned:** G7 and B4.23 read 189,549 B on pixel/121 9a09acb, which is +3,827 over 185,722.

**Two of Lens's Importants became clauses inside existing tests,** so the suite stays at 600. No
new page loads a replay: both reuse pages the tests already load.

| Finding | Where | Red on 7f6fee1 (acdb572's product code) |
|---|---|---|
| The 3D's leaders aren't filmed | Q5's test, on its own page. The leaders (`[data-model] > .model-leaders`) are shot alone in their paths' box, and each pixel's distance from the ground is summed. With the face open the sum must be at most 0.6 of the rest's (the film leaves about 0.45). This read doesn't depend on how the film is drawn | 10,132 open against 10,132 at rest: full ink |
| A held plank press from a scrolled page | Q6's test, on the first-visit page from fix round 1, moved from 1440 × 900 to 1024 × 768. Q8's played page finds the aim and the scroll (the band's top 60 px above the window), since the settled hull is the same. During the replay a plank is pressed there. Once the replay is done, its face must lie wholly in the window under the bar, and every scroll event must go only up | the face stays at −58.8 px and the page doesn't scroll (517 to 517) |

**Moved, not weakened:** fix round 1's Important 3 read (nothing inert, fading or hooked after Back
in the loft) is now taken once the replay plays, on the same page, rather than after it ends. It
still bites: on 74bd6ba's code (before fix round 1) it fails, alone in that test with the new
clause.

**The run on 9a09acb** (probe/121 fbab2f2, this branch's `e2e/` merged with pixel/121, a scratch
build, `PLAYWRIGHT_PREBUILT=1`, port 3379):
- Q1/Q2/Q7, Q3, Q5, Q6/Q8 and B4.23 pass.
- G7 failed only its two Hc clauses at the round-1 pin (189,504). Re-pinned to 189,549, G7 and
  B4.23 pass: G7 is +11,122 over main's 178,427 against a budget of +11,339.

## Decision 14 (Lens on eef0204: the merge-lag state)

**Re-pinned:** G7 and B4.23 read 189,584 B on pixel/121 0687aa3, which is +3,862 over 185,722 and
35 B over fix round 2's pin.

**Two clauses run on the `pen-live-lag` site,** which is sprint 120's Z5 state: the live fixture
whose run is the newest merged sprint, so the door's plank is pencilled and has no seat in the
chunk. Both sit inside Q5's test, in one page at 1440 × 900, Full at rest. No replay is added, and
the suite stays at 600. The site is a kept feed site (`crew.site`, `untilHome`), started once per
worker, so the test now takes `crew`.

| Check | What it reads | Red on 9a09acb (eef0204's product code) |
|---|---|---|
| Q5 on the lag site | The door's Enter opens the pencilled face (120). 1,200 ms on, the canvas shot alone, outside the face's box grown 8 px, is the closed frame filmed (0.55 toward the ground, sRGB) on all but 1% of its opaque pixels. Nothing is set aside for the seat: decision 14 gives the face none in the chunk, and Pixel's build draws only the film | 37,668 of 120,373 pixels off: the hull is unfilmed |
| Q7 on the lag site | ← from 120 to 119, then → back onto 120. The walk must be a cut: no `data-unloft`, only 120 shown and opaque from the first frame, focus on it, and no frame drawn from 100 ms after the key. Pixel's seatless film draws one rAF after the popstate, about 16 ms | the walk plays 119's put-back |

**The run on 0687aa3** (probe/121's merge with pixel/121, a scratch build, `PLAYWRIGHT_PREBUILT=1`,
port 3381, 2 workers): the four Q tests, G7 and B4.23, 6 passed. G7 read 189,584 B (+11,157 over
main's 178,427, against a budget of +11,374), and B4.23 read the same figure. The red proof ran on a
scratch build of 9a09acb (eef0204's product code), with Q5's test alone: the two lag clauses were
its only failures.

## Decision 15 (Lens on 23d9e59: a cold landing films the loft twice)

Two clauses, each inside an existing test, so the suite stays at 600. Both are red on 23d9e59's code
and green on main's (a scratch build of `origin/main` ebd1012, whose product is f971967's, served
with `next start` and read through `PLAYWRIGHT_BASE_URL`).

| Finding | Where | Red on 23d9e59 | On main |
|---|---|---|---|
| Important: the loft filmed twice, and the tone jumping at the settle | Q1's test, at 1440 × 900 and 1024 × 768 (`landingRead`). A first visit's cold load of the door's `/#120` (a face with a seat) lofts with the face open. The page is shot as painted (canvas and veil), and the canvas alone, on every frame from 200 ms before the loft's end to the third settled frame. Over the hull's pixels (the canvas alone opaque) outside the face's box grown 8 px, at least 48 levels from the ground at rest, the tone is the median of each pixel's distance from the ground over its distance in a reference. The last 3 loft frames and the first 3 settled ones against the last loft frame: max/min at most 1.15. The last loft frame against the same page's rest frame with no face open (the same clip): 0.45 within 15% | 1.000, 1.000, 1.000, 2.178, 2.178, 2.178 (max/min 2.178 at 1440; 2.171 at 1024). The loft reads 0.207 of the rest's tone at both widths: two films | max/min 1.000 at both widths; the loft reads 0.456 at both (12,883 pixels at 1440, 8,312 at 1024) |
| Nit: the key's swatches read from a filmed frame | Q1's test: the same cold load of `/#120` in a tab whose replay played (it opens settled). Its `--wash-lit-0` to `-3` equal the rest page's with no face open. Q5's test, on the merge-lag site: the same, while the seatless door's face is open | Q1: `#ededea #cfd7d2 #c3c9c6` at rest, `#ebefec #dee5e2 #d8dfdc` landed (1440; 1024 the same but `#cfd7d3` at rest). Q5 lag: `#eaeae7 #cfd7d2 #c3c9c6` at rest, `#eaeeeb #dee5e2 #d8dfdc` open | Q1: equal at both widths. Q5's lag site runs on the checkout's build only, so it has no main read |

**Why a median tone, not a pixel count or an ink sum.** One film of 0.55 scales every pixel's
distance from the ground by 0.45, and two by 0.2025. Most hull pixels lie within 40 levels of the
ground, so a double film moves them by under 16 levels, which the suite's per-pixel tolerance
(Q5's) can't see. An ink sum sees it, but an open seat (Fc's dark inside, about 4,000 pixels at
1440) raised the sum to 0.56 to 0.58 of the unfilmed hull on a correctly filmed open face. The
median leaves out the seat, the leaders and the planks the replay rewinds.

**The tolerance:** main reads 1.000 across the settle and 0.456 for the loft, so 15% leaves the
fix room for an emptied seat or a leader at the settle, and two films (0.207, a jump of 2.2) fail by
far.

**Cost:** Q1's test went from 1.9 to 2.9 minutes on this machine (two workers, the old and new specs
side by side on 23d9e59's build): about 30 s a width, mostly the loft's 2.2 s of frames on
SwiftShader. If shard 2 passes the cap, the first cut is the 1024 landing.

**X5 on 23d9e59 (CI shard 3, "Z3, Full, 390 × 664"):** run alone four times here, and it failed
all four, but never at 390. The failures were at 1440 and 1024, and they varied from run to run:
- a press on a plank, read 300 ms later, showed no face;
- Put it back, read 150 ms later, still showed the face.

Z3 reads at fixed real-time pauses that the unloft's contract (shown by 900 ms, gone by 700 ms)
doesn't promise. CI's log at 390 shows the door's Enter held: `/` with no face at 150 ms, then
`/#120` at the next key, and every later read one key behind. Z3 waits only for `REST`, and on a
first visit the replay is still `playing` at rest (here 1.2 s at 1440 and 2.8 s at 390), so a
press then is held by design (contract check 6). That's a test fault, not the product's. Decision 16
rules it so, and Z3 is edited below.

**On Pixel's f28ed39** (`pixel/121-states`, this branch rebased onto it, a build of the merge,
`PLAYWRIGHT_PREBUILT=1`):
- The film clause passes: across the settle 1.000, 1.000, 1.000, 0.990, 0.990, 0.990 (max/min
  1.010) at both widths, and the loft reads 0.456 of the rest's tone.
- Q5's test passes whole, the merge-lag swatches included.
- **Q1's landed swatches stay red.** The fix stops the key reading the filmed frame (`swatch()` is
  gated on `!opened()`), but a cold landing then never writes `--wash-lit-n`, so the key paints the
  fills. Painted at 1440 in a played tab: at rest `rgb(237, 237, 234) rgb(207, 215, 210)
  rgb(195, 201, 198)`; landed on `/#120` `rgb(251, 250, 247) rgb(217, 224, 220) rgb(199, 205,
  202)`. The visitor sees the key's colours change with the face open, until it closes.

## Kept checks this sprint edits, for Lens

- **X5's Z3 (`e2e/laid-open.spec.ts`, decision 16).** Z3 read every key at fixed real-time pauses
  (150 ms after a key, 300 after a press or tap, 400 after Back) from a rest that a first visit's
  replay still held. Sprint 121's contract makes both wrong: check 6 holds presses until the replay
  is done (from 1024, decision 17), and the unloft shows the face by 900 ms and takes it away by
  700. Now:
  - Z3 starts from `restPlayed` (rest, then `data-moment` past playing).
  - Each read waits, in the page, for the state its key promises: the face alone, focused, with no
    `data-unloft` (an open); or no face, focus on a door, no `data-unloft` (a close).
  - The wait stops at the contract's bound, counted from the key's own event: from 1024, 900 ms
    for an open and 700 for a close; below 1024, 200 either way. A walk and a key that changes
    nothing keep the old fixed 150 ms pause. On 1ed0ef3 a walk returned at the first poll, about
    0 ms (Lens's nit on 686cf26); now it waits out the 150 ms. X5 is green twice on 686cf26 with
    this change.
  - The wait never passes or fails anything itself, and the reads after it are unchanged. Every
    assertion and `expect` stays (129 before and after), and the 100 ms "shown" reads still time
    from the key.
  - **Proof:** 3 runs in a row green on f28ed39 (3.5 minutes each). Red on a scratch mutant of
    f28ed39 whose door drops Enter (a capturing keydown that prevents it): "Enter on the door, Z3,
    Full, 1440 × 900" fails, with 17 more after it.

## Lens on 686cf26: Calm pressed over a face opened in Full

**One clause, inside Q3's test (`calmHome`), so the suite stays at 600.**
- **What it does:** in Full at 1440 × 900, on a fresh played-tab page for each of Escape, Put it
  back and Back:
  - the door's Enter, and the face landed by 900 ms;
  - Calm pressed with the mouse, and the page left still;
  - then the close, with 700 ms of clocked frames shot (the canvas alone).
- **What it expects:**
  - `data-unloft` "fade", then gone;
  - no frame with more than 20 pixels off the blend from the open frame to the last frame;
  - no face by 700 ms.
- **Red on 686cf26:** every close sets "home" and flies the plank home. Moving frames were 30, 31
  and 30, with up to 6,730, 6,914 and 6,701 pixels off the blend (Escape, Put it back, Back).
- **A page each:** pressing Full on the same page asks for the loft and its replay, which hold the
  next press (the first draft's second and third opens never happened).
- **Cost:** Q3's test went from 54.6 s to 1.9 minutes on two workers beside the old spec. Back is
  the cheapest to drop, about 20 s.

## Kept checks racing Hc's motion (decision 20)

- **E22 (`ship-moment.spec.ts`), edited.** Its closes in Full were read at fixed times, while the
  put-back keeps the face shown until `data-unloft` clears:
  - `clickIn`'s Put it back, 300 ms after the click;
  - `backFrom`, 300 ms after the address left ("one Back after a click on …", and after a step);
  - Z4's Escape (300 ms), Put it back (300 ms, followed by the next press) and Back (400 ms,
    "faces after one Back").
- **The evidence.** A scratch probe (`next start`, real time, Full at 1440 × 900 in a played tab,
  five tries per build) timed a clicked Put it back to the face gone:
  - 686cf26: 307, 202, 629, 141 and 621 ms. The 300 ms read saw the face in 2 of 5.
  - 23d9e59: 129, 205, 178, 781 and 132 ms, 1 of 5. Pixel saw the same on 23d9e59's own build.
  - So E22's green on 23d9e59 was luck. The spread is the product's; one try passed 700 ms in real
    time.
- **The change.** Each of those reads now waits for no face shown and `[data-model]` without
  `data-unloft`, which interface.md removes in the task of the frame that draws the motion's end
  (`untilClosed`). The wait counts from the close's own event, at most the contract's bound: 700 ms
  in Full from 1024, 200 below. It never fails itself, so the reads after it judge as before.
  Steps (cuts), opens (`pressAt`'s 800 ms, inside the 900 ms bound) and Off's Back to a face keep
  their fixed reads. Every `expect` stays (115 before and after).
- **Proof**, on 3660443 (Pixel's Calm fix) with this branch's commits, `PLAYWRIGHT_PREBUILT=1`:
  - E22 passes 3 runs in a row (2.3 minutes each).
  - On a scratch mutant of the same tree whose Put it back does nothing (a capturing click that
    prevents it), E22 is red: "Put it back on face 120: pressed, on /, no face shown" at
    1440 × 900 and 390 × 664 (face 120 still shown), and the second click after it.
- **The Calm clause** (Lens on 686cf26) passes on 3660443: "fade" then gone, and 0 pixels off the
  blend on every frame, for Escape, Put it back and Back. Q3's test ran in 1.5 minutes alone.
- **D1 (`home-tally.spec.ts`)** is sprint 120's recorded antialiasing flake
  (`.crew/sprint/120/checks.md`). Left as it is.
