## Sprint 102: the wash (Eb)

**Goal:** the Theseus's planks washed by the week they went in, newest palest, with swatches in the
key. Chosen by the crew (the roadmap's milestone "Every plank a sprint", sprint Eb), not the owner.

**Size:** M. Pixel led (the gate, the 3D wash and lighting, the led numbers' ink), Forge built the
2D (`washOf`, `data-wash`, the `--wash-n` tokens, the key's swatches and its table), Probe wrote the
checks (E10 to E16, folded into the kept suite), Iris read the build (E17).

**Contract:** `.crew/sprint/102/contract.md`. Interface: `.crew/sprint/102/interface.md`.
Decisions: `.crew/sprint/102/decisions.md` (4 is the gate, 5 Iris's read, 6 the fix round).

### Results

- **The gate (decision 4): the wash ships in light and dark, lit at 0.2.** Iris's 0.25 failed at
  390 × 664 (seat 6.0 sat 0.032 off its week; the limit is 0.03). Retaken on the integrated head
  with the real tokens, 20 of 22 planks read (3.0 and 5.0 leave no pixel after the 1 px inset):

  | Scheme, window | Week 0 swatch | Week 2 swatch | Gap | Largest spread | Worst plank |
  |---|---|---|---|---|---|
  | Light, 1440 × 900 | 0.954 | 0.821 | 0.133 | 0.040 | 0.022 |
  | Light, 390 × 664 | 0.951 | 0.818 | 0.133 | 0.039 | 0.024 |
  | Dark, 1440 × 900 | 0.660 | 0.402 | 0.259 | 0.027 | 0.014 |
  | Dark, 390 × 664 | 0.657 | 0.402 | 0.255 | 0.029 | 0.016 |

  A four-week stand-in (all four washes aboard) and Iris's stand-in for the ship after this merge
  (102 at wash 0, 16 at 1, 5 at 3) also hold. Dark washes: `#949d9f #58646a #434e53 #222d31`.
- **E10 to E16:** folded into kept checks (B1.4, B1.8, B2.3, K1, W11, E1) with the plank map in
  `e2e/wash.ts`. Red first on 76c912a (6 of 7), green on the integrated head.
- **E14:** the newest week's planks in dark measure 0.289 relative luminance (floor 0.15).
- **E16:** at most 4 draws a frame (cap 8); 3D chunk 173,103 B gzip -9 (cap 250,000); the wash's
  markup +198 to 206 B gzip on `/` (cap 512); 0 B of script added; CLS 0 at 1440 × 900 and
  1366 × 625. The key's rendered swatches sit within 0.007 L of their week in light, 0.004 in dark.
- **E17, Iris:** `changes`, 8.8 fresh against production's 8.75 at 1440: better at 1440, 1366 and
  1024, the same at 390, better Off and in print. Her one must (5.4) and two riders (5.3, 5.5) are
  fixed in this PR (decision 6). Her rulings 5.1 and 5.2 keep Pixel's dark ink and the deck's card.
- **Suite:** the whole suite, 533 of 533, on 05b06d9 (the first integrated head, 51.8 min). After the fix
  round (Iris's 5.3 to 5.5), the eight spec files it touches (sheet, sheet-foot, plan, phone-window,
  window, model-loft, motion, invariants) passed 80 of 80 on f9c3f0b, and `pnpm verify` passes.

### Checks retired or rewritten (for Lens)

- **B2.3's "no swatch in a row"** (sprint 101's E3) retires: E12 puts a swatch in every row.
- **B2.3's folded row:** its M was the folded weeks' merges summed (sprint 101, decision 15). By
  Iris's 5.4 it is now every merge dated before the row's Monday, so the rows sum to the caption's
  aboard and laid; once #182 merges, "Before 30 Nov · 5 of 17" would have read beside "of 101 laid".
  B2.3 asserts the new M and `data-merged`, adds the rows' M sum, and on its four-new-weeks site
  asserts the new M exceeds the old so the site tells the rules apart. Its year pattern drops (5.5).
- **The colour-literal invariant** (`e2e/invariants.spec.ts`) admits `--wash-0..3` as tokens, as the
  interface sets them as opaque hex for the chunk to read.
- **E1's reference drawing** (`e2e/phone-window.spec.ts`) draws today's records with their washes.

### Screenshots

Kept out of git (the crew's rule), in the run's scratchpad: Pixel's PR windows at 1440 × 900,
1366 × 625, 1024 × 768 and 390 × 664, light and dark, Full and Off (the wash and the key's swatches
at every pinned window); the gate's frames at 1440 and 390 with their per-plank readouts; Iris's
pairs of production and this head at 1440, light and dark, Full and Off, her stand-in for the ship
after this merge, and the loft's frames in dark; Forge's key with next week's and a cross-month
row's words. Lens's nit asked for them here; the gate's table above is their measured summary.

- **Lens:** `ship` on d40b432, first review, no Important findings. Two nits ride along with the
  next sprint that touches the code: chipped numbers on a wash-0 plank in dark, and these shots.

### Owner's view

Nothing here needs the owner: no owner path, no facts changed.

### Left for later (decisions 1, 5 and 6)

Iris's 12 px before the key's counts and a 1 px seam shade to give the flatter light hull its form;
the cross-month empty run's 5 px; the loft's ink switch felt on a real GPU; and Ec's list (leaders at
768 × 1024 and 792 × 575, the stern at 1024, the mid-strake air, seat 1.0's dot, the key on paper).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvcQqDcgLgeCBsRhqNt
