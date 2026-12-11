# Sprint 106's contract mutant (Probe)

**The mutant.** A bare Fa on 71ef451, built in a scratch tree (never pushed; the diff, 160 lines,
is Probe's scratch):

- `components/crew-line.tsx`: a second `p` after `p[data-crew-line]`, decision 2's
  `[data-since][data-base="2026-11-30"][data-count="20"][data-total="22"]`, reading "Since 30 Nov
  his crew has replaced 20 of the 22." (the oracle's words on today's records, hard-coded, so the
  mutant can't stand in for F6), so `/read` gains it too.
- `components/ship-key.tsx`: the caption's second paragraph "His AI crew rebuilds it a plank a
  sprint, each numbered for its sprint." then a `[data-since]` span in ink, "Since 30 Nov it has
  replaced 20 of the 22."
- `app/globals.css`, below 768 only: `main > header` and `.title-sky` `display: contents`; main's
  grid areas name, role, lead, notes, band, crew, since, contact, row (Read as page and the motion
  control, no longer pulled up over the band), key, record, revisions, facts; the contract's
  geometry (`--narrow-w` (width − 48) × 1.25, left margin 20 − `--narrow-w` × 0.051282 unclamped,
  `--narrow-lift` 0, the DWL label hidden), the band 12 px under the lead or notes; no note under
  360 wide (the contract's "none at 320 × 568").

It reads as the contract's order at 390 × 664 and 320 × 568, and F1 to F8 pass on it (F6 skipped,
its sentence hard-coded). F1 to F7 are red on 71ef451; F8, a guard, is green there.

**Runs.** The unedited `e2e/` of 71ef451 against the mutant's build, 2 workers, in three parts on a
machine shared with Forge's builds (the whole suite would be about five hours):

1. The first 12 files alphabetically, 41 tests, all green: agent-record, bar-landing, cards,
   chart-labels, content, crew-bar, crew-control, crew-hull, crew-live, crew-model-off,
   crew-model, crew-motion.
2. Batch A, the contract's kept specs and the likeliest neighbours (home-notes, invariants,
   keyboard, live-layer, model-landing, motion, one-site, particulars, phone-window, plain-words,
   plan, plates, read, sheet, sheet-foot, ship-moment, tablet-window, trials, trials-chart,
   window): 193 tests, 19 red, 174 green, 46 minutes.
3. Batch B, the remaining specs that load `/`, `/read` or `/trials` (see the end).

Not run on the mutant: the specs that load only `/crew`, `/log` or its records (crew-replay,
crew-replay-hull, crew.spec, log-*, large-font-crew, large-font-hint, large-font-steps); the move
touches neither page.

## Red on the mutant, and what was done

| Check | Spec | Why it goes red | Done on probe/106 |
| --- | --- | --- | --- |
| J1, J3, J5, J6, J8 | `home-notes.spec.ts` | the flagship's note at 320 × 568, which the contract removes (F3) | `e2e/notes.ts`: 320 × 568 shows none; the flagship's alone is read at 360 × 640 (an F1 window, Ja's fit) (f120634) |
| B3.16 (E6) | `motion.spec.ts` | pins the narrow drawing at min(380, band) / 390; the contract's is (width − 48) × 1.25 / 390. Not on the contract's list; Forge found it too | rewritten for the formula, 0.005 kept (744f028) |
| W9 | `phone-window.spec.ts` | the crew line "6 px under the shown notes" below 768 (the band now stands between), and E2's caption words | below 768 the line stands under the band's box; 6 px under the notes from 768; Fa's caption by the oracle (ab28991) |
| W10 | `phone-window.spec.ts` | the foot row's ink clearance is shot at scroll 0, and the row is now under the contact links, below the fold: "no visible ink to measure" | the row is brought into view before the shots (d2f52b1) |
| W11 | `phone-window.spec.ts` | the sky and band heights below 1024 | Fa's re-read on forge/106 at d8a32b0 (FA_HEIGHTS; first-screen.ts unedited) (42e0057) |
| B1.4 (E4) | `plan.spec.ts` | "letters DWL" below 768; the contract hides it | stations 0, 5 and 10 alone below 768 (ab28991) |
| B2.4 | `read.spec.ts` | the dated sentence is "other text" in /read's title block | allowed, in the oracle's words (296d49a) |
| B2.7 | `read.spec.ts` | /'s `p[data-since]`, hidden from 1024 as the crew line is, read as a hidden fact | exempted beside the crew line (296d49a) |
| G4 | `plates.spec.ts` | the phone's contact links at 390 × 844 moved down 156.7 px | re-read on forge/106 (K7's read, the same top) |
| K7 | `sheet-foot.spec.ts` | the links "24 px lower below 1024". Not on the contract's list | 42 px lower from 768 to 1023; Fa's places below 768 (42e0057) |
| B2.3 | `sheet.spec.ts` | E3's caption words, and the fill site: the undated plank counted in no row, its down wait a merged sum that drops | Fa's amendment: the fill drops every merge record of the newest merge's week, the wait reads the served rows against the oracle, the rows' A sum to the planks aboard and M to every sprint laid (296d49a) |
| T3, T4, T16 to T18 | `trials.spec.ts`, `trials-chart.spec.ts` | the sweep and the phones' freeboard move with the first window | the sweep is Forge's (regenerated); T3's phone readings re-read on Forge's build |
| E21 | `ship-moment.spec.ts` | "the rest state of a loft whose frames come 40 ms late: still, got settled", a load-dependent read (Probe's memory, ship.md) | none: it passed on forge/106 at d8a32b0; not the contract's |

**Not red on the mutant, red on Forge's build: B3.1** (`model-landing.spec.ts`). Its title region is
`main > header`'s box: the mutant's `display: contents` header had none (0 × 0) and read nothing;
Forge's subgrid header spans the band's row, so the hull's pixels in the model's layer counted as
the title's. Rewritten: each region must have an area, and below 768 the title region sets the
model's layer aside (296d49a).

## Batch B

crew-replay-home, facts-scan, facts, headings, home-door, large-font, large-font-bar, model-cost,
model-fallback, model-harness, model-loft, model-off, model-quality, model-teardown, model-touch,
not-found, profile-sections, smoke, trials-console, trials-doors, trials-drag, trials-side: 73
tests, 3 red, 70 green, 10.5 minutes.

| Check | Spec | Why it goes red | Done |
| --- | --- | --- | --- |
| T11 | `trials-drag.spec.ts` | the frame's measure at /trials/320x568 (25.94) against the committed sweep's 107.4: the mutant didn't regenerate the sweep | none: Forge's regenerated sweep (b40ac29) |
| T36 | `trials-console.spec.ts` | `[data-freeboard]` 193.2 against the direct measure 36.47, the same stale sweep | none, as T11 |
| B3.2 | `model-loft.spec.ts` | "covered pixels on the canvas's edge … 390 x 844 at DPR 2: 26", and on Forge's build also the title block's pixels changing through the loft (its region spans the band's row, as B3.1's) | rewritten (below) |

**Counts.** Before any test was added, `--list --shard=n/4` gave 135, 135, 135 and 134 (539). With
F1 to F8 it gives 137, 137, 137 and 136 (547); phone-ship.spec.ts lands whole in shard 4. The
rewrites add no test.

## On Forge's final build (57bf18f, the sprint branch's head)

With probe/106's `e2e/`: phone-ship (F1 to F8), model-landing, model-loft, home-notes, motion,
phone-window, plan, read, plates, sheet-foot, sheet, trials, trials-chart, trials-drag and
trials-console, 99 tests: 98 green and B3.2 red, then rewritten and green (model-loft 3 of 3);
large-font.spec.ts and large-font-bar.spec.ts unedited, 8 of 8 green. W11's, K7's, G4's and T3's
re-records were read on d8a32b0 and hold on 57bf18f.

**B3.2** (`model-loft.spec.ts`): its title region is `main > header`'s box, which spans the band's
row below 768 (B3.1's case), and at rest the canvas runs past the full-bleed window (x −1.9 to
425.4 at 390 x 844, clipped by the layer), where the hull's soft shadow ends at the window's right
column at alpha 0.02 at most (15 px). Rewritten: each region must have an area, the title region
sets the model's layer aside below 768, and the settled frame is read on the layer's edge rows and
columns, counting any pixel over alpha 0.05 (above the shadow's 0.02 tail; Lens's fix round 1, where
it was 0.5 or more at first). Proved on Forge's build with a mutant pulling the layer's foot up
60 px: 484 pixels on its edge at 0.5, 486 at 0.05, red.

**B3.1's bite**: a mutant recolouring `.title-lead` once the canvas exists turns the rewritten
title clause red at 390 x 844 with the layer set aside (20,647 px) and at 1440 (8,705 px).

## Clauses retired or changed in meaning, for Lens

1. **W9, "the crew line 6 px under the shown notes", below 768.** The ship now stands between the
   notes and the line (Iris's call 1), so no gap to the notes exists. Replaced there by "under the
   band's box"; kept as written from 768 to 1023.
2. **B1.4 (E4), "letters DWL", below 768.** The contract hides the strip's DWL label below 768 ("The
   geometry"). Stations 0, 5 and 10 are still pinned there; DWL from 768.
3. **K7, "24 px lower than main's" below 768, and W11's, G4's and T3's phone pins.** Each pinned
   the links or the sky under the band's old place below the links; they are re-read on Forge's
   build (K7's links, W11's sky and band, G4's 390 x 844 links, T3's two freeboards). From 768 to
   1023 K7 keeps a drop, 42 px (the second line's 18 added).
4. **B3.2, "covered pixels on the canvas's edge" at any coverage, at 390 x 844.** The full-bleed
   band (the contract's geometry) sends the canvas past the window and lets the shadow's faint tail
   (alpha ≤ 0.02) reach the window's edge; the clause now counts any pixel over alpha 0.05 on the
   layer's edge. Needs Lens's acceptance, and Iris's eye on the cut shadow tail.
5. **B3.1 and B3.2's title region below 768** sets the model's layer aside, since the header's box
   now spans the band's row; both gain an area precondition, which closes the 0 × 0 gap.
6. **J1, J5, J6, J8's flagship-alone phone read** moves from 320 x 568 to 360 x 640: the contract
   shows no note at 320 x 568 (F3). 320 x 568 now asserts none.
7. **B2.3's fill site** drops every merge record of the newest merge's week instead of the newest
   alone: under the amendment the newest alone can serve the build's own `/`, so its wait could
   never see the records' change.

## Fix rounds

- **Round 1 (Lens on 618e79f).** F2 adds 640 x 460, 752 x 460, 667 x 375 and 740 x 360 at 8 px, and
  568 x 320 inside the window (main's own links end there at 312.8, 0.8 px into the 8 px), in Full
  at rest and with WebGL refused: red on 618e79f at all five in both modes. W9 pins the crew line
  6 px (±0.5) under the band's foot below 768. B3.2's edge read counts pixels over alpha 0.05.
- **Round 2 (Lens on 238b845).** F4 reads /read at 568 x 320 and 740 x 300 too, where /'s
  short-window rule hid the dated line on /read as well: red on 238b845 (16 failures, all on
  screen at those two windows, scripts on and off; print and the earlier windows green).
