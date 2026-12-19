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
- **The fade** (Q3) is read two ways, and either passes. The first is the clocked opacity: a frame
  between 0.05 and 0.95, reaching 1 from 120 to 320 ms. The second is a declared opacity animation
  or transition on the face (`getAnimations()`), from at most 0.5 to 1 (or down to at most 0.05 for
  a close), lasting 150 to 300 ms. The reason is that CSS and Web Animations run on the document's
  timeline, which Playwright's clock doesn't hold, so a 200 ms CSS fade can end in real time
  between two clocked frames. Either way the face must be shown in the press's task below full
  opacity (open), or still shown (close).
- **Seat regions** (Q4, Q5) come from `restMap`: three Calm loads painted by `data-wash`.

## Where each check lives

| Check | Test | What it reads |
|---|---|---|
| Q1 | "Q1 the unloft, Q2 the put-back and Q7 the walk" | Full at 1440 × 900 and 1024 × 768: a press on a plank with a face (and at 1440 the door's Enter). Something visible within 100 ms; at least 8 moving frames; by 900 ms that face alone is shown, opacity 1 and focused at `/#N`, with the record's words (X1's oracle); `data-unloft` "out" for N, then gone; at most 8 draws a frame (B3.6) |
| Q2 | the same test | Escape (1024), Back (1440), and Put it back after the walk (1440). By 700 ms: no face, the canvas back to the frame from before the open, focus on the door, the entry from before the open. At least 4 moving frames on the way home; `data-unloft` "home" for N, then gone |
| Q7 | the same test | At 1440 ← from the door's face, then ←, ← and → 3 frames apart: the face walked to, alone, opaque and focused; no `data-unloft` set (a cut, decision 5); no frame drawn from 100 ms after the last key; at most 8 draws a frame |
| Q3 | "Q3 Calm, reduced motion, Full below 1024 and Off" | The door's Enter, then Put it back: a fade (above) with Calm stored at 1440 × 900, with reduced motion at 1024 × 768, and in Full at 390 × 664 (decision 5). `data-unloft` "fade" set, then gone. No frame has more than 20 pixels off the blend between its ends (no plank travels), on the open and on the close. Off stored and WebGL refused at 1440 × 900 stay cuts: opacity 1 at the first frame, gone at the first frame, no hook set |
| Q4 | "Q4 the proud cue and Q5 the open seat" | Full at 1440 × 900. The pointer where `data-pick` is the door's plank's seat: `data-proud` is N, and at least 20 pixels change, none more than 10 px from the seat (Iris: 3 to 4 px proud, plus its shadow line). The pointer gone: the hook is unset, the rest frame is back, and no frame is drawn for 2 s. Keyboard focus on the door (Tab) does the same for its plank (decision 4), and a blur undoes it |
| Q5 | the same test | The door's face open, 1200 ms on, the canvas alone (no veil). At least half the seat's own mapped pixels are neither the closed frame's colour nor that colour filmed (0.55 toward `--background` as painted). Every opaque pixel more than 6 px from the seat and outside the face's box grown 8 px (where the landed plank lies flat in the strake column) is the closed frame filmed, to 16 levels, on all but 1%. `data-proud` is unset, and the hull's boxed number is N's alone (X1's `seatRead`). The seat's colours (Fc's inside, `#8c9491` light) are Iris's to judge |
| Q6 | "Q6 the moment first and Q8 a face above the window" | Full at 1440 × 900 on a first visit, the door clicked 10 frames into the replay. No face before `data-moment` is done; `data-unloft` first set at or after done; the face shown, opaque and focused within 900 ms of done. `playing` and `done` fall within one frame of an unpressed first visit's |
| Q8 | the same test | Full at 1024 × 768, scrolled so the band's top (where the faces lie) is 60 px above the window. A press on a plank with a face, 1.5 s on: the face wholly in the window under the 52 px bar; every scroll event at most the start (only up); no layout shift at all (raw entries, input or not); no navigation |

Budgets not in a Q test: the chunk is G7's and B4.23's, re-recorded below. `/`'s HTML is E23's,
unedited. Script outside the chunk is B2.10's, unedited. Paint is B3.6's 8 draws, read inside Q1
and Q7, and G7's CLS. INP on the slow profile is B3.9's, unedited.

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
- **Q4:** `data-proud` is never set, and the canvas doesn't change under the pointer or with the
  door focused.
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

### Re-recorded for Hc's share (G7 and B4.23)

The contract gives Hc "at most the 2.3 KB gzip -9 left of the milestone's 3 KB (G7's H clause)".
The unloft lives in the chunk by design, as Hb2's walk did, so the older clauses take Hc's share,
as sprint 120 took Hb2's.
- **The base:** G7's own read on main is 185,722 B (CI run 50516190809 on f971967, job
  155871109487, the "G7 chunk" annotation; Pixel's read agrees).
- **Hc's share:** 3,072 − (185,722 − 184,984) = 2,334 B gzip -9.
- **G7 (`ship-moment.spec.ts`):**
  - `CHUNK_BUDGET` (Fb's 6 KB) and `GA_BUDGET` (the G milestone's) each add `HC_CHUNK_SHARE`.
  - The H milestone's clause over Ha's 184,984 B becomes the milestone's whole +3,072 B (it was Hb1's
    256 + Hb2's 768). This is the plan's budget.
  - The per-sprint pin moves from Hb2's (+768 over Hb1's 185,043) to Hc's (+2,334 over Hb2's
    185,722), as Hb2's replaced Hb1's.
- **B4.23 (`live-layer.spec.ts`):** `MILESTONE_BUDGET` and `GD_BUDGET` each add `HC_SHARE`, the same
  2,334 B.
- **Weakening note for Lens:** the `expect(` counts are unchanged. The bounds grow only by Hc's
  planned share, and the cap that holds Hc's chunk is the H clause at the plan's 3 KB, plus the
  250,000 B cap.

### At risk on the build (not reachable with the mutant)

- **X5's Z3 and E22's X2 "shown within 100 ms"** read the face's `checkVisibility()`, not its
  opacity. The mutant showed the face at once. If Pixel's build holds `:target` back until the
  plank lands, they turn red. Interface.md says the face is shown from the press's task; Pixel's
  note (2) keeps the address moving in the press's task.
- **G2, G5 and G6 with a held press (Q6):** none of them presses during the moment, so a hold can't
  reach them. Q6 reads the timing against an unpressed visit itself.
- **B4.21 and B3.6's stillness:** the proud cue is drawn on hover or focus only, and none of those
  checks hovers the hull or focuses the door. If B3.6's "at rest" read leaves the mouse over the
  hull after a hover, it would see the cue's frame. Run B3.6 on Pixel's head.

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
  - Q4: under 1 minute on main, where it fails early.

  On a build that moves, Q1 shoots about 300 frames, so expect about 3 minutes. That is about 7
  test-minutes, or 3.5 minutes on shard 2's two workers. Shard 2 comes to about 29 minutes.
- **Read shard 2's time on the build's first CI run.** If it passes the cap, the first to cut is Q1
  at 1024 × 768 (its press and Escape, about 40 s), then Q6's unpressed reference (about 45 s),
  which can become a constant pinned from main's read: playing 2,416 ms and done 5,216 ms after
  landed.
