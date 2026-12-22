# Sprint 124 (La, "Room"): the contract mutant (Probe)

**The outcome:** on a bare taller band, 35 of the 608 kept tests go red, and all 35 are green on
the base build. By cause:
- 10 pin the band's or the title block's box, or the heights;
- 3 pin the drawing's scale or lettering;
- 7 pin fit 1's words, its query, or where the notes stand;
- 4 pin the trials sweep;
- 7 state rules La's build has to meet;
- 4 are noise from how crude the mutant is.

A further 5 went red only under load and were green when rerun. The prefix for this milestone's new
checks is **FS** ("Full size"): FS1, FS2, and on through Le.

## The mutant

This is a scratch commit `cc652c2` on a local branch, `scratch/124-mutant`, made from
`origin/sprint/124-room` at `59c2513`. It was never pushed, and its CSS is in the appendix. It is
CSS only, apart from fit 1's query in `lib/trials-fits.ts`:

- **From 1280, fit 1 at every height.** Fit 1's query becomes `(width >= 80rem) and (height <
  56.25rem), (width >= 80rem) and (height >= 56.25rem)`, in `app/globals.css` and
  `lib/trials-fits.ts` alike, and its `where` becomes "From 1280 px wide." The words are left as
  they were.
  - Iris's "opened to all heights" would be `(width >= 80rem)`. That query already opens 7
    `@media` rules in `globals.css`, and `lineOf` fails the build on a fit whose query opens more
    than once. So La's query needs a form that opens once, and the contract should write it.
- **From 1024, the hull fills the band.** `--strip-s` becomes `min((100cqh - 39px) / 168, (100cqw -
  80px) / 855)`: the hull's depth (168 units under the stations' tops), or its stern to the DWL's
  end (855 units).
- **From 768 to 1023, a band 1.5× as tall.** The band's height is set to 1.5× its old height, and
  the hull runs edge to edge, 16 px from each side.
- **Phones.**
  - The hull is 12% larger and centred.
  - The station figures (`.plan-figure`) are hidden, and the trim takes 8 px back.
  - The numbers' tier is translated up 8 px, but not its leaders. That part is crude.
- **The chunk's camera is untouched.** It registers on the drawing's box, so it scales with it.

What it drew (headless shell, DPR 1; the 2D hull is `.ln-outline`'s box):

| Window | `[data-plan]` | Base | 2D hull | Base hull |
|---|---|---|---|---|
| 1440 × 900 | 1408 × 438.9 at y 387.2 | 1408 × 309 at y 517.1 | 1212 × 229 | 1003 × 190 |
| 1366 × 625 | 1334 × 249.7 (held) | same | 1008 × 191 | 758 × 143 |
| 1280 × 1024 | 1248 × 578.6 at y 371.4 | 1248 × 445.2 at y 504.8 | 1061 × 201 | 858 × 162 |
| 1024 × 768 | 992 × 241.3 (held) | same | 818 × 155 | 625 × 118 |
| 768 × 1024 | 768 × 335.6 | 768 × 223.8 | 736 × 139 | 659 × 125 |
| 390 × 664 | 390 × 131.7 | 390 × 126.7 | 383 × 72.5 | 342 × 64.7 |
| 320 × 568 | 320 × 106.8 | 320 × 104.4 | 305 × 57.6 | 272 × 51.5 |

- **The band at 1440 × 900 is Forge's.** Forge's own read of his build on `forge/124` (`2edfdb1`)
  gives 1408 × 438.9 at y 387.2, the same box. So the band's reds at that window should carry over
  to the build.
- **The painted 3D hull falls short.** At 1440 × 900 it is about 945 × 252 by eye from the
  screenshot (base about 836 × 208). That is short of Iris's 1204 × 335, because a uniform 2D scale
  can't give her lens. Checks that read the canvas's own geometry are moved less here than they
  will be on the build. Forge reads 1217 × 331 on his.

## How it ran

- **The full suite on the mutant:** `PLAYWRIGHT_PREBUILT=1 PLAYWRIGHT_PORT=3317 playwright test
  --workers=3 --reporter=list,json`, in a scratchpad copy of the mutant tree with its own
  `next build`.
  - It ran on a 4-core machine shared with other agents' builds, at a load average of 7.6 to 11.
  - The first run finished 550 of 608 tests in 2 h 00 min, 12:20 to 14:20. Then the background
    cap (2 h) stopped it, before its report was written.
  - A second run took the 58 tests the first never reached, plus its 30 reds again, for their
    messages: 88 tests in 31.8 min.
  - So a full run here is about **2 h 15 min on 3 workers under that load**, about 4.4 tests a
    minute. CI's eight shards are not comparable.
- **Base:** the 11 reds that could plausibly be load or harness reds ran on the unedited base build
  (`59c2513`, port 3318, 3 workers). All 11 were green: I1, D1, B4.49, M3, B3.1, B3.2, B2.7, B4.24,
  X5, T36 and J1. The other 24 reds name the mutant's own boxes or queries in their messages.
- **Green on rerun:** five tests were red in the first run at load 9 to 11 and green on the rerun.
  They read frames and timing, not boxes, so they are load and not the mutant's:
  - `model-landing.spec.ts` B3.7
  - `model-quality.spec.ts` B3.12 (the frame hog)
  - `plan-replay.spec.ts` M1
  - `sheet.spec.ts` B1.1
  - `ship-moment.spec.ts` G5

## The reds by cause

"Rewrite" means La changes the pinned thing on purpose, so the clause is rewritten with its
strength and its reason. "Kept, La must pass" means the clause states a rule the build has to keep;
the mutant broke it only because it is bare. "Noise" means the red comes from the mutant's crudeness
and says nothing about La.

### 1. The band's or the title block's box, the pinned heights (10 tests)

| Spec, clause | What went red | La |
|---|---|---|
| `phone-window.spec.ts` W11 (`first-screen.ts` `HEIGHTS`) | "sky, band or foot heights changed": 1440 × 900 band 438.9, was 309; 792 × 575 band 343.6, was 229; 768 × 1024 band 335.6, was 223.8; and every phone row (390 × 664 band 131.7, was 126.7, and so on) | Rewrite `HEIGHTS`, every row the band moves, re-read on the branch with the reason |
| `window.spec.ts` W2 | at 1440 × 900 on default and live: the key plan `[679,98,720,209.6]`, was `[879,98,520,385.5]`; plan `[16,387.2,1408,438.9]`, was `[16,517.1,1408,309]`; "boxes above the band, and [data-plan]'s, moved" (13 lines) | Rewrite: the boxes above the band move at 1440 × 900 by design (see "For Quill" 1) |
| `window.spec.ts` W5 | the same two boxes after the resize back to 1440 × 900 | Rewrite with W2 |
| `home-notes.spec.ts` J4 | "[data-plan]'s top at 1440 x 900: 387.19 against main's 511.52", where at most 8 px is allowed | Rewrite: the band's top is meant to rise |
| `sheet-foot.spec.ts` K7 | the phone contact links moved 2.4 to 6.6 px against main's, where 2 px is allowed below 1024 (430 × 746: 606.4 against 599.8; 320 × 568: 516.8 against 514.5) | Rewrite with the phone band's new height, or keep it if La's phone band costs nothing |
| `plates.spec.ts` G4 (G13) | at 390 × 844 the five contact links are 5.0 px lower than main's, where 0.5 px is allowed | Rewrite with the phone band, as K7 |
| `phone-window.spec.ts` W8, both tests (default; live, open and resting fixtures, light and dark) | at 393 × 659 and 320 × 568 the contact links aren't wholly inside the window less 8 px | Kept as a rule (U3). It costs any phone growth: 320 × 568 had 1.5 px over W8's 8 and 393 × 659 had about 2.3, so La's phone band must give back at least what it takes there |
| `phone-ship.spec.ts` F2 | the same links at 320 × 568 and 393 × 659 (links at 516.8 to 560.8 at 320 × 568) | As W8 |
| `plan-replay.spec.ts` M3 | print at 1440 × 900: the drawing's shot is 1440 × 678, where the settled one is 1440 × 606 | Rewrite, or La keeps print's band equal to the screen's. Fit 1 now changes print's title block (see 3) |

### 2. The drawing's scale and lettering (3 tests, rewrite)

| Spec, clause | What went red | La |
|---|---|---|
| `motion.spec.ts` B3.16, the scale clauses | "the drawing's scale 1.4947 against the rule's 1.2368 at 1440 x 900", and the same at 1366 × 625 (1.2423 against 0.9347), 1024 × 768 (1.0082 against 0.7699), 390 × 664 (1.2276 against 1.0962) and 320 × 568 (0.9764 against 0.8718) | Rewrite: B3.16 restates Iris's `--strip-s` rule and the phone's scale, and both change. Its other clauses are in 4 |
| `plan.spec.ts` B1.4 | "stations 0, 5 and 10 (no DWL below 768) on / at 390 x 664" and at 320 × 568 | Rewrite: the figures are hidden by design on phones. Forge hides `.plan-figure` from 768 too, so on his build B1.4 will also go red from 768 up |
| `phone-ship.spec.ts` F5 | at 1366 × 625 the key's caption is 4 lines, where 3 are wanted: its width is `clamp(204px, 100cqw - 52px - 891 * var(--strip-s), 236px)`, so a larger scale narrows it | Rewrite if the caption's form changes (Iris's frame puts it on one line over the band). Otherwise La keeps it at 3 lines |

### 3. Fit 1 opened: its words, its query and where the notes stand (7 tests)

| Spec, clause | What went red | La |
|---|---|---|
| `trials-chart.spec.ts` T19, T20, T21 | the seven queries against `e2e/trials-fits.ts`, the stamps, 65 windows whose server stamps differ from the frame's matches, the count line ("in 1 of the crew's 7 fits"), the regions at the 13,029 grid points, and 1440 × 900's regions after a tap | Rewrite: `e2e/trials-fits.ts` quotes fit 1's query and `where` word for word and must take La's. Its words ("under 900 tall or wider than 13:8 (4,383; 1,141)") and the region counts are re-read |
| `home-notes.spec.ts` J1 | at 1440 × 900, scripts on and off: no "Notes" label under the lead, and no short names beside the notes | Rewrite: `e2e/notes.ts` encodes fit 1's rule (`height < 900 \|\| width / height >= 13 / 8`), and at 1440 × 900 the notes now go into the key plan's rows |
| `home-notes.spec.ts` J5 | the rendered placement at 1440 × 900 is `rows`, where `lead` is wanted, and the first Tab stops in main differ | Rewrite with `notes.ts` |
| `home-notes.spec.ts` J6 | short names shown at 1440 × 900: 0, where 5 are wanted, light and dark | Rewrite with `notes.ts` |
| `live-layer.spec.ts` B4.24 | the Tab order on home-live and home-resting, light and dark: each key plan link is now followed by its note's `#decisions` link, so the door and the foot's `/log` come 5 stops later | Rewrite: fit 1 at 1440 × 900 adds 5 Tab stops between the key plan and the door |
| `crew-replay-home.spec.ts` B4.49 | the Tab order on the replay site, light and dark: `door` is false and `foot` is `/work/ai-gateway`, not `/log`, for the same 5 note links | Rewrite with B4.24 |
| `read.spec.ts` B2.7 | / in print, light and dark: "Key plan Each opens its …" is hidden. The opened query has no `screen`, so print from 1280 drops `.key-head` | Kept: La writes fit 1's query so that print keeps the key's head (for instance `screen and …`), or the contract rules otherwise |

### 4. The trials sweep and the phone links' freeboard (4 tests, rewrite)

| Spec, clause | What went red | La |
|---|---|---|
| `trials.spec.ts` T4 | 35 windows where the sweep differs from a fresh measure by more than 0.5 px, all phones (390 × 664 22.44 against 27.5, 393 × 659 16.36 against 21.5, 375 × 548 37.59 against 42, and so on) | Rerun the sweep: `pnpm build && node .crew/sprint/63/trials-sweep.mjs` |
| `trials.spec.ts` T3 | the direct measures at 320 × 568 (20.58 against production's 22.9) and 390 × 664 (22.44 against 27.5), `[data-freeboard]` against them, and the dimension's ends, at 1440 × 900 and 390 × 844 | Rewrite with the sweep's and production's numbers |
| `trials-drag.spec.ts` T11 | `[data-freeboard]` 27.5 against the direct measure 22.44 | Rerun the sweep |
| `trials-console.spec.ts` T36 | "the measure inside the frame (20.58) against the sweep's 22.9", /trials/320x568 at 390 × 844 and 1440 × 900 | Rerun the sweep |

The sweep moved only at phones, because the mutant kept the links' places from 768. If La moves
any link from 768, more windows will move.

### 5. Rules La's build must keep (7 tests, kept, La must pass; B3.16's clearance clauses also listed here)

| Spec, clause | What went red | Why it's the build's job |
|---|---|---|
| `laid-open.spec.ts` X4 (Z2) | at 792 × 575, 800 × 600, 900 × 700, 1000 × 700 and 1023 × 768, scripts off and Off, default and live: a click at the door's centre opens nothing (`#123` not reached), and at 900 × 700, 1000 × 700 and 1023 × 768 the strip isn't wholly in the first window (742.6 to 776.6 at 900 × 700) | **The 1.5× band from 768 pushes the rest strip and its door below the fold on short tablet windows.** A real cost. La's band from 768 to 1023 must give way under about 800 tall, or the contract rules on Z2 (see "For Quill" 2) |
| `home-tally.spec.ts` D1 | check 4 in Full: at 1440 × 900, 2 tick px past the copper dot's forward rim; at 1366 × 625, 111's chip touches 114's and 122's touches 108's | The tally's ticks and chips must stay clear at the new scale |
| `motion.spec.ts` B3.16, the riders and numbers | riders off their place at 1366 × 625 (9 lines); numbers meeting at 1366 × 625 and 390 × 664, Full at rest | The lettering's clearances at the new scale |
| `window.spec.ts` Wa | sprint 108 in pencil on 5.0: at 1536 × 715 the pencil number has no film chip, and the canvas covers 0.34 at its centre, where 0.5 is wanted; at 1366 × 625 the lettering meets its box | As D1 |
| `home-merge.spec.ts` I1 | at 1366 × 625 the served pencil doesn't differ from the inked oracle by more than `CANVAS_SLACK` (`differs: false`) | The control fails: the next seat's pencil doesn't show as different. The seat is probably clipped or under the face at the larger scale; not traced. The build must keep every plank in view |
| `tablet-window.spec.ts` W16 | at 1024 × 768 the lettering "115" is outside `[data-plan]`, clipped by its overflow | My height formula ignored the led-out tier under the keel. The build places it |
| `window.spec.ts` W3 | at 1280 × 680, 1366 × 625 and 1536 × 715 the station figures "0", "5" and "10" are outside `[data-plan]`, clipped | Pass on the build if the figures are hidden from 768, as Forge's interface says. W3 reads shown lettering only |
| `model-loft.spec.ts` B3.2 | 32 ship pixels on the model layer's edge rows and columns when settled, at 390 × 844, DPR 2 | Noise in kind: my phone hull is centred 3 px from the window's edge. La's phone growth must keep a margin. Forge says B3.2's wide law changes on his build anyway (`WIDE_HOLD "width"`), so that clause is a rewrite in La |

### 6. Noise from the mutant's crudeness (4 tests)

| Spec, clause | What went red | Why it's noise |
|---|---|---|
| `phone-window.spec.ts` E1 | every seat as the newest at 390 × 664 and 320 × 568: "the leader's foot (…, 542.9) isn't at the number's box top" (92 and 89 lines) | I moved the phone's numbers up 8 px in CSS but not their leaders. La moves the tier in `lib/lines-plan.ts` (PHONE), where the leaders follow |
| `phone-window.spec.ts` W10 | the newest's place at 390 × 664 and 320 × 568, the same leader foot | As E1 |
| `laid-open.spec.ts` X5 (Z6) | at 390 × 664, Off, light and dark: the door's focus ring isn't whole (left 86%, right 98%) | The centred 12% hull puts the newest's boxed number near the band's clipped edge. It's kept: La's phone door must show its whole ring |
| `model-landing.spec.ts` B3.1 | 718 pixels of the drawing outside the profile's box change at the hand-off, 390 × 844, DPR 2 | My phone hull reaches the window's edge. Forge's build changes B3.1 from 768 for another reason (below) |

## Not shown by this mutant, but named by the build

- **B3.1 from 768 must be rewritten.** In `model-landing.spec.ts` (around lines 481 to 540), B3.1
  says the canvas's CSS size equals `.plan-wide`'s box at 768, 820 and 1024 to 1920.
  - On Forge's build, from 768 the canvas is the drawing's box ∩ `[data-model]`'s, to keep within
    the contract's "no larger than [data-plan]'s box" budget: 1408 × 439 at 1440 × 900, where
    `.plan-wide` is 2386 × 807.
  - The whole-pixel and buffer = CSS × ratio parts still hold, and phones keep the drawing's box.
  - My mutant leaves the canvas on the drawing's box, so it can't turn this clause red. It is a
    rewrite in La, as Forge reported to Atlas.
- **B3.2's wide law changes.** Forge's interface says the loft holds frame 1's framed width from 768
  (`WIDE_HOLD "width"`), so B3.2's "(1 + 0.10 e(u)) × height" no longer holds on the wide drawing.
  That is a rewrite in La. Phones are unchanged.
- **E23's bytes** (`ship-moment.spec.ts`) were green on the mutant, which adds no markup. The rider
  adds `.face-laid` to the face and ", d Mon" to the strip, so E23 is re-recorded on the build with
  its reason.
- **The sweep from 768.** The mutant kept the links' places from 768, so T3, T4 and T16 moved only
  at phones.

## For Quill (the contract)

1. **"Nothing above the band moves" can't hold at 1440 × 900 with fit 1 opened.** The plan's shared
   rule keeps the notes' and key plan's boxes "to 0.5 px at every HEIGHTS window". With fit 1 at
   every height from 1280:
   - at 1440 × 900 the key plan moves from `[879,98,520,385.5]` to `[679,98,720,209.6]`;
   - the five notes go from under the lead into the key plan's rows;
   - five `#decisions` links join the Tab order before the door.
   
   The same holds at every window from 1280 that is 900 tall or more at under 13:8, such as
   1280 × 1024. The contract states that exception, and W2, W5, J1, J5, J6, B4.24 and B4.49 are
   rewritten to it.
2. **The 1.5× band from 768 costs the rest strip and the door on short tablet windows** (Z2 in X4,
   from 792 × 575 to 1023 × 768). Either the band from 768 to 1023 grows only where the window
   leaves room, or the contract retires "the strip wholly in the first window" there, with the
   reason, for Lens.
3. **Fit 1's query must open once in `globals.css`.** Plain `(width >= 80rem)` opens 7 times, and
   `lineOf` fails the build on it. It should also say whether print takes the compact form (B2.7).
   `e2e/trials-fits.ts` and `e2e/notes.ts` then take the contract's text.
4. **Phones have about 1.5 px to give at 320 × 568 and 2.3 at 393 × 659** before W8's 8 px margin
   breaks. "A modestly taller band" there must be paid for nearly in full by the figures' row.

## The prefix

**FS**, for "Full size", numbered across the milestone (FS1 and on, through Le), and always
written whole: FS3, never "S3" or "F3".
- **No collisions.** `\bFS[0-9]` matches nothing in `e2e/`, `lib/`, `components/`, `globals.css` or
  any sprint's `contract.md`.
- **Distinct from the existing numbers.** The bare L numbers (sprint 111's L1 to L5, "L3's, kept"
  in `home-plank.spec.ts`) and phone-ship's F1 to F8 are separate tokens: `\bF3\b` doesn't match
  FS3, and `\bFS3\b` doesn't match F3.
- **Not "La1".** It would read as L-something, and the sprint letters only run to Le.

## What I couldn't run

- **No single full run of all 608 in one invocation.** The first run hit the 2-hour background cap
  at 550 tests, and its report was lost. The missing 58 ran in a second run, alongside the 30 first
  reds again. So each of the 608 ran at least once, but the 30 first reds ran in a second, quieter
  pass.
- **I1's cause (the seat at 1366 × 625) is not traced.** It is classed as "the build must pass".
- **No run on Forge's head** (`forge/124`). This list is the bare band's. Running the same 35 and
  the B3.1/B3.2 rewrites on his head is the next step once his commits settle.
- **The painted 3D at Iris's 1204 × 335** wasn't reached. The mutant scales the 2D uniformly, so
  canvas-geometry reds may be fewer here than on the build.
- **No real GPU, Safari or phone.** Everything ran on headless Chromium with SwiftShader.

## Appendix: the mutant's CSS (appended to `app/globals.css`)

```css
.sheet {
  --strip-s: min((100cqh - 39px) / 168, (100cqw - 80px) / 855);
}

@media (48rem <= width) and (width < 64rem) {
  .sheet > [data-plan] {
    height: calc(1.5 * (64.5px + 196 * (100vw - 44px) / 891));
  }

  .sheet > [data-plan] > .plan-wide {
    --s: calc((100% - 32px) / 811);
    width: calc(1408 * var(--s));
    margin: calc(48px - 82 * var(--s)) 0 0 calc(16px - 76 * var(--s));
  }
}

@media screen and (48rem > width) {
  main {
    --narrow-w: calc((100% - 48px) * 1.25 * 1.12);
    --narrow-trim: calc(8px - var(--narrow-w) * 0.307332);
  }

  main > [data-plan] > .plan-narrow {
    margin-left: calc((100% - 0.8 * var(--narrow-w)) / 2 - var(--narrow-w) * 0.051282);
  }

  main > [data-plan] > .plan-narrow > .plan-figure {
    display: none;
  }

  main > [data-plan] > .plan-narrow > .plan-below {
    translate: -50% -8px;
  }
}
```

The queries are written so they don't repeat any fit's `@media` text: `screen and (width < 48rem)`
is fit 3's, and the first build failed on it.
