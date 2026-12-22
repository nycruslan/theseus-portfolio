# Sprint 124: Room (La)

**Goal:** the whole ship drawn about twice as large on `/` from 768 px, under the same title block.
**Milestone:** Full size (`ROADMAP.md`), its first build sprint, chosen by the crew from the roadmap.
**Size:** M. Contract: `.crew/sprint/124/contract.md` (Quill). Checks: `e2e/full-size.spec.ts`,
FS1 to FS7 (Probe). Built by Forge, forge-2, Pixel and pixel-2, with Iris directing the forms
(`direction.md`).

## What a visitor sees

- **From 768 the hull is about twice as large** (Iris's painted-area metric, CI's renderer):

  | Window | Main | This PR | Floor |
  |---|---|---|---|
  | 1440 × 900 | 838 × 211 | 402,827 px² (2.28×) | 353,636 |
  | 1366 × 625 | 99,216 px² | 202,960 (2.05×) | 198,432 |
  | 1024 × 768 | 71,526 px² | 145,160 (2.03×) | 143,052 |
  | 768 × 1024 | 81,282 px² | 130,626 (1.61×) | 121,923 |

  Every plank is still in view and numbered, and nothing is cropped.
- **The band has three forms by its own aspect:** wide, column and split. Each places the caption,
  the newest face, the week key, "Keel: his rules" and the open face's note and landed strake
  (`direction.md`).
- **At 1440 × 900 the title block takes the compact form** production already shows at 1440 × 899,
  so the band is 130 px taller. Every box above it matches 1440 × 899's to 0.1 px. Fit 1 on `/trials`
  says so in its words.
- **The rider:** the newest face says when it was laid (`merge.json`, else the feed's
  `last.mergedAt` for that sprint).
- **Unchanged:** phones (Lb's), `/crew`, `/log` and the yard (their guards run unedited), and every
  contact link (31.8, 26.9, 17 and 589.7 px of slack as on main).

## Contract results

- **On the head:** FS1 to FS7 pass, with 292 tests in the contract's 46 spec files green (Probe,
  1.1 h). FS checks fail on main except FS1's containment, which Probe proved against a mutant.
- **Budgets:**
  - 0 B of script outside the chunk.
  - The chunk is +717 B, 205 B over La's +0.5 KB share and taken from the milestone's 6 KB
    (decision 6).
  - `/`'s HTML is +211 B by E23.
  - CLS 0 (I4) and the LCP element is text.
- **`HEIGHTS`:** only the 1440 × 900 row moved. The trials sweep was re-run at 13,106 windows and
  no freeboard moved.

## Kept checks rewritten or retired, for Lens

Every one, with its reason, is in `contract.md` under "Reds from the contract mutant" (Probe's
mutant: `mutant.md`). In short:
- **Re-read for the new layout:** `HEIGHTS`' 1440 × 900 row, W2, W5, E5, J4, J1, J5, J6, E2,
  F5, T19–T21, B4.24, B4.49 and F7's hash.
- **The canvas:** B3.1, W4, W5 and B3.8's canvas box are now Pixel's band-clipped rule. B3.1's
  1.0 px registration bound is unchanged and passes at 0.71 px at DPR 2 (decision 3).
- **The loft and scale:** B3.2's wide law (the loft holds the drawing's width), and B3.16's scale,
  now E6's per-form rule.
- **Iris's calls:** S1, S2 and V5 (column hides "signed by", split keeps the flat face).
- **Reads, not thresholds:**
  - S4 counts painted glyphs only, not characters behind an ellipsis.
  - Wa reads after the replay, since main failed it the same way mid-replay.
  - M3 reads print against its own drawing, since print keeps the full key plan (fit 1 is
    `screen and`).
- **Re-pinned bytes:** G7, E23 and B4.23 at the measured bytes.
- **An added `test.skip(`:** `e2e/full-size.spec.ts:1171` is the suite's `PLAYWRIGHT_BASE_URL`
  guard on FS3's live-fixture describe. That state needs this checkout's build served against the
  fixture server, so it can't run against a remote URL. CI never sets the variable
  (`.github/workflows/ci.yml`), so FS3 runs on every CI pass. It is the same guard as in 30+ specs.
- **Retired:** B1.4's "DWL label and station figures 0, 5 and 10" from 768. The contract takes them
  out of the band, as every frame of the canvas shows, and FS4 holds that none show.

## Decisions

`decisions.md` 1 to 10. The main ones:
- phones wait for Lb (1);
- the DPR 2 registration miss was a rounding mismatch, fixed in the product (3);
- `/crew`'s scale leak was fixed in `loft.ts` (`6f244b9`);
- the bow keeps 8 px under the band at every window;
- split's 2D takes the lens's rise, so no ghost bow (9);
- CI's LCD text flipped the open face's raster over the canvas, so `.face-full` keeps a layer
  (`will-change: opacity`, 10).

Deferred to Lb:
- the strake number's fade (8);
- the column's smaller 2D/3D length gaps (9);
- Iris's 8 px caption aim.

## Not verified

A real GPU, Safari, Firefox or a phone. The unloft's flight past frame 0 in this sandbox. Quill's
cold read (the stop rule) is run on this PR's preview.

No owner path or `content/` is touched. The direction was offered as an Owner's pick in #210.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvcyLajgH1eudtRf3c1
