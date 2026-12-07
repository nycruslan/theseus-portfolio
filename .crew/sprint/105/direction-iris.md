# Sprint 105 direction (Iris): Rebuilt since you looked

**Canvas:** https://claude.ai/artifact/BqrwiwAP9vFdbmSVHCYR21. It's private until the owner shares
it. The Studio shows its frames from `design/`: 27 WebP stills at 1x, listed in
`design/frames.json`.

**The verdict: build F as drawn.** It is better than production where the milestone acts:
- **The phone:** 8.5 against 8.0 at 390 × 664, and 8.0 against 7.5 at 320 × 568.
- **The replay:** 9.1, against Ec's one plank at 8.7.
- **The Off still:** 8.8 against 8.6.
- **A returning visitor:** 9.0 at 1440 and 8.75 at 390.

It is the same as production at rest at 1440, 1366 × 625, 1024 × 768 and in dark, by design: nothing
above the band moves, and the caption keeps its line count.

My proposal's canvas stop rule holds:
- better at 390 × 664 and 320 × 568;
- no worse at 375 × 548, 360 × 560 and 390 × 844;
- nothing above the band moves at 1440 × 900 or 1366 × 625.

## Scores (`design/rubric.md`)

Every frame is drawn on production's real `/` on 7 Dec, 09:49 to 09:58 UTC: the live 3D, fonts warm,
the feed live with 105 drawing. Production served #185 (`f1440.json` and the other frame reads in my
scratchpad). Scores are fresh, against the owner's calibration examples (my chain runs higher; see
sprint 100's `decisions.md` 3). Each is design ×2 / originality ×2 / craft / functionality.

| Frame | F | Production | First verdict |
|---|---|---|---|
| **1440 × 900 at rest** | **8.8** (8.5 / 9 / 8.5 / 9.5) | 8.75 (8.5 / 9 / 8.5 / 9) | The same: the second sentence now says what changed |
| **The replay, 1440 (five frames)** | **9.1** (9 / 9.5 / 8.5 / 9) | Ec's moment, 8.7 (sprint 100's canvas) | **Better** |
| 1366 × 625 | 8.75 (8.5 / 9 / 8.5 / 9) | 8.75 | The same; the key ends at 555, as today (band foot 561) |
| 1024 × 768 | 8.5 (8 / 9 / 8 / 9) | 8.5 | The same; the key ends at 686, as today (band foot 699) |
| **390 × 664 (five notes, ship, links)** | **8.5** (8.5 / 8.5 / 8 / 9) | 8.0 (8 / 7.5 / 8 / 9) | **Better** |
| 390 × 664, ship first (the flagship note alone) | 8.3 (8.5 / 8.5 / 7.5 / 8.5) | 8.0 | Better, less so: not recommended |
| **320 × 568** | **8.0** (8 / 8 / 7.5 / 8.5) | 7.5 (7.5 / 7 / 7.5 / 8.5) | **Better** |
| 375 × 548 and 360 × 560 (Off reads) | About 8.25 | About 8.0 | No worse |
| The still, Calm (stalled loft, reduced motion) | 8.75 (8.5 / 9 / 8 / 9.5) | 8.75 at rest | The same at rest, and the change now reads without motion |
| The still, Off | 8.8 (8.5 / 9 / 8.5 / 9.5) | 8.6 (8.5 / 8.5 / 8.5 / 9) | Better |
| Dark, 1440 at rest | 8.75 | 8.75 | The same |
| Dark, the open beat | 8.8 (8.5 / 9.5 / 8 / 9) | — | |
| **Since your last visit, 1440** | **9.0** (8.5 / 9.5 / 8.5 / 9.5) | 8.75 | **Better** |
| Since your last visit, 390 | 8.75 (8.5 / 9 / 8 / 9.5) | 8.0 | Better |

**What holds the replay at 9.1:**
- **In frame 2, a lifted stern plank shows its back face** as a dark slab above the sheer. A lifting
  plank must show only its outer face.
- **My leaving numbers ride by a screen offset,** not their planks. Pixel's ride their planks, as
  Ec's do.
- **In dark, the oldest planks' wash sits near the inside's shade,** so the seams carry the open
  beat.

## My calls, for Quill's contract (Fa first)

1. **The phone's first window (below 768).**
   - **The order:** name, role, lead, the notes Ja's fit shows, the ship, its two-line caption, the
     contact links, then Read as page and the motion control.
   - **Measured in the shell (Chromium 157 headless here; CI's 156 sets wider, so Quill quotes CI's
     numbers):**

     | Window | The ship's 3D hull | Links end | Production's links |
     |---|---|---|---|
     | 390 × 664 | 328 × 83 at y 420 (7.4% of the window, production 6.0%) | 622 | 484 |
     | 320 × 568 | 263 × 66 at y 303 | 527 | 474 |
     | 375 × 548 | — | 489 | 358 |
     | 360 × 560 | — | 483 | 358 |
     | 390 × 844 | — | 622 | — |

   - **Decision 3:** at 390 × 664 all five notes stay above the ship, not only the first. At
     320 × 568 the flagship note gives way. With it there the links end at 575, 7 px past the fold,
     and at 566 even with a hull 24 px narrower, too tight for CI's wider shell.
   - **The motion row leaves the 390 × 664 window** (it starts at 630). It stays in the window at
     390 × 844, and it is already below the fold at 320 × 568 today. Quill: grep the kept checks that
     pin the row's place.
   - **The geometry:**
     - station 0 at x 20 and station 10 at the window's width less 28, so the "10" sits inside;
     - `--narrow-w` = (width − 48) × 1.25, with its left margin 20 − `--narrow-w` × 0.051282;
     - the strip's DWL label hidden below 768, since it ran off the edge;
     - no row over the drawing's head any more, so `--narrow-lift` is 0.
2. **The words.**
   - **The first visit's base:** the Monday that starts the oldest key row whose planks are all
     aboard ("N of N"). Empty rows at the old end are skipped. The count is the sum of those rows, so
     the sentence and the key agree by construction. On today's records that is 3 of 3 plus 16 of
     16, so "since 30 Nov" and 19. Production's key still dates 18, because 104's record lands with
     this branch.
   - **Desktop:** the count replaces the caption's second sentence. "His AI crew rebuilds it a plank
     a sprint, each numbered for its sprint. Since 30 Nov it has replaced 19 of the 22." The second
     sentence is in ink and the first stays muted. It keeps four lines at 1440, 1366 and 1024. "Of
     103 laid" goes; the foot already says 103.
   - **Returning:** "Since your last visit it has replaced 6 of the 22." With every plank replaced,
     "Since your last visit it has replaced all 22." It names the visit, not a sprint number the
     visitor can't place, and it fits the same four lines, so the swap holds its box.
   - **The phone:** today's crew line stays, then "Since 30 Nov his crew has replaced 19 of the 22."
     (48 characters), or "Since your last visit his crew replaced 6 of 22." (48). Each is one
     line at 320.
   - **No date phrase can make the count run long:** two digits at most, and "all 22" past 21.
3. **The replay** (Full, once a visit; it replaces Ec's moment, which becomes its case of one).
   - **The rewind:** the replaced seats rewind to their holders at the base before the loft plays.
     The numbers swap in place as a cut while nothing moves (sprint 103's decisions 3.3 and 3.4).
   - **Out, as a ripple, oldest first:** each plank turns pencil in its seat, then lifts and drifts
     astern with its own number riding it in pencil, and fades. The stagger is capped so the whole
     out phase ends by about 900 ms.
   - **Open, about 300 ms:** each empty seat is a hole whose far side shows the hull's inside face,
     unlit. That's the card drawn from both faces with back faces in the inside's colour
     (`#8c9491`, dark: the ground mixed toward `--card-old`), exactly the yard's grammar in
     `lib/model/ships.ts`. It is never a flat fill on the plank, which read as old planks or fresh
     ones.
   - **Refit, in merge order, by about 2.4 s:** each plank comes in, in pencil, seats, washes and
     inks its new number (Ec's ink step).
   - **No number** stands on a moving plank that isn't its own (sprint 103's decision 3.1).
   - **Timing:** it starts on the settled frame, not the loft's clock, so a stalled loft still plays
     it. Calm, reduced motion, Off and no WebGL get the still (call 4). Fc plays the same beats in
     the 2D where there's no WebGL.
   - **Skip:** with no skip control (decision 4), a press anywhere on the hull ends it on the
     settled frame.
4. **The still**, for those who didn't see the motion: a stalled loft, Calm, reduced motion, Off,
   no WebGL and print.
   - **The rim:** each replaced plank takes a pencil rim, about 1.5 px wide and 2 px inside its
     seams. In the 3D it is drawn in the card's shader from the plank's own box (the hull's local x
     plus 312, and 59 minus its local y). In the 2D the plank's path is stroked 7.5 px in pencil,
     clipped to itself, under a 4.5 px stroke in its own fill, then the seam again.
   - **The legend:** the sentence carries it inline, an 18 × 11 swatch (1 px ink edge, pencil
     outline 3 px inside, `aria-hidden`) before the count. So the key grows no row; at 1440 it has
     6 px to spare.
   - **The rim is pencil, never copper:** copper means live now.
   - **In Full after the replay, no rim:** the visitor just watched it.
   - **Unread:** forced colours (I'd take GrayText) and the dark rim.
5. **What stays:**
   - every box above the band at 1440 × 900 and 1366 × 625;
   - the key's rows and swatches;
   - the foot;
   - LCP as text;
   - CLS 0;
   - 0 B of script on `/` outside the chunk, except Fd's one integer (Owner's pick, decision 2).

## Answers to Quill's open questions (`plan.md`)

1. **The base.** I take Quill's reading: the Monday of the key's oldest dated row, never "Before…".
   - The count is the planks aboard whose merge falls on or after that Monday, which is the dated
     rows' sum.
   - Today it agrees with my "all aboard" rule (30 Nov, 19).
   - Where the oldest dated row is only partly aboard, it gives "all 22", the paradox complete,
     which is the better sentence.
2. **An undated newest merge: count it, in the key's newest row and in the sentence.**
   - The newest row is open-ended ("Since 7 Dec"), and an undated plank is newer than every dated
     one, so it certainly belongs there. Counting it is true, not a guess.
   - A sentence of 18 over a replay that moves 19 planks would read as an error to anyone who
     counts. This amends sprint 100's truth rule ("counted in the key only once dated") for the
     open newest row alone.
3. **The phone's notes:**

   | Window | Notes shown |
   |---|---|
   | 390 × 664 and 390 × 844 | All five, above the ship |
   | 375 × 548 and 360 × 560 | None, as today |
   | 320 × 568 | None: the flagship note gives way (call 1) |

   So J1, J3 and J5 narrow only at 320 × 568. I didn't read 360 × 640.
4. **The caption's lines.** Below 768 it is two lines everywhere: the crew line, then the count, each
   at most 51 characters, and each one line at 320. Every pinned link stays in its window (call 1's
   table).
5. **Order against position.** The order changes visually only, by grid areas; the DOM keeps the
   band before the title block and hidden from assistive tech.
   - `display: contents` goes on `.title-sky`, and on the header only if Chromium keeps its
     children's semantics; Forge checks that in the accessibility tree.
   - `first-screen.ts` stays unedited, and there's no new Tab stop.
6. **1024 to 1439.** The replacing sentence keeps the caption's four lines, first visit and
   returning alike. The key ends at 686 at 1024 × 768 (band foot 699) and at 555 at 1366 × 625 (foot
   561), as today. I didn't read 1280 × 800.
7. **Fill rate** is Pixel's. The phone hull paints 7.4% of the window at 390 × 664, against 6.0%
   today, so about 1.2× the pixels, not my proposal's 1.4×.

**One amendment to Fb's plan.** The planks leave in a ripple, oldest first, not all together. Lifted
together, 19 hatched planks read as one pencil blanket sliding off the hull. In the record's order,
each stays a plank.

## How the canvas was made (to redo it)

My scratchpad: `/tmp/claude-0/-home-user-theseus-portfolio/02e4a520-c6d0-57b6-b492-21f0db33cfa2/scratchpad/iris105/`.
Nothing from it is in the repository.
- **The seats:** `seats.mjs` reads this branch's records with the site's own `seatPlanks` (through
  jiti). Today: 86 to 104 on 19 seats, 83 under the live 105. At 30 Nov: 64 to 85. At 98:
  99 to 104 replaced 77 to 82.
- **The renderer:** `cv.mjs` routes the 3D chunk and patches the card material in flight:
  - `side: 2`, plus a `discard` for front faces at alpha under 0.01;
  - back faces in the inside's colour, converted to linear as `Color.set` would;
  - a vertex offset for lifting planks;
  - the rim from a per-slot box function.
- **The states:** `cv.mjs` sets each slot's state through the 92-float `uStates` upload, and the
  phone layout through grid areas (`display: contents` on the title block).
- **The frames:** `batch.sh` renders every frame, `webp.mjs` converts them to 1x and 2x WebP, and
  `webp-jobs.txt` lists the crops.
- **The 2x WebPs are the canvas's uploaded assets;** the 1x ones are `design/`.

## What I couldn't verify

- **A real GPU, phone, Safari or Firefox.** These are SwiftShader stills, so the replay's feel and
  frame rate are unread.
- **Not rendered:**
  - the dark scheme's rim;
  - forced colours;
  - print;
  - 1280 × 800, 1536 × 715 and 768 × 1024.
- **Axe and impeccable's detector** don't apply to a canvas of renders. They're Fa's gates.
- **CI's shell (156) sets text wider than this one (157).** Every phone fit above needs CI's
  numbers before the contract pins it.
- **The ship-first frame's note** wraps "reads." alone. That comes from my cloned notes block, not
  the design.
