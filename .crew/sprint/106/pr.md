## Sprint 106: the ship in the phone's first window, and the dated sentence (Fa)

**Goal:** a phone's first window shows the Theseus under his notes, and the caption says what the
crew replaced since the key's oldest week. Chosen by the crew (the roadmap's milestone "Rebuilt
since you looked", sprint Fa), not the owner.

**Size:** M. Probe ran the contract mutant and wrote the checks, Forge built it, and Iris read the
running build.

**Contract:** `.crew/sprint/106/contract.md`. Decisions: `.crew/sprint/106/decisions.md`. The
contract mutant's record: `.crew/sprint/106/mutant.md`.

### What a visitor sees

- **On a phone:** below 768 the title block is a subgrid and its sky is `display: contents`, so the
  ship's band moves into the first window between the notes and the crew line. This is grid order
  only: the DOM, the accessibility tree and the Tab order are unchanged (F7), and `first-screen.ts`
  is unedited. The move sits under `@supports (grid-template-rows: subgrid)`; without subgrid the
  page keeps today's order.
- **Under the ship:** "Since 30 Nov his crew has replaced 20 of the 22."
- **From 1024, the key's caption:** "His AI crew rebuilds it a plank a sprint, each numbered for its
  sprint. Since 30 Nov it has replaced 20 of the 22."
- **The count:** from the key's own rows (`lib/ship-key.ts`), with the undated newest merge counted
  in the newest row (`.crew/sprint/105/decisions.md` 5). The total is the hull's 22 seats, always
  (decision 3). The date and the count each sit in a nowrap span, so neither splits (decision 4).

Measured boxes (Forge, the suite's headless shell, WebGL refused):

| Window | Band | Links end | Notes |
|---|---|---|---|
| 390 × 664 | 419 to 546 | 641 | 5 |
| 375 × 548 | 293 to 415 | 510 | 0 |
| 360 × 640 | 346 to 464 | 559 | 1 |
| 320 × 568 | 306 to 411 | 550 | 0 |

### Results

- **F1 to F8** (`e2e/phone-ship.spec.ts`, against the oracle in `e2e/ship.ts`): F1 to F7 are red on
  71ef451 and all pass on 57bf18f. F8 is a guard, green on both. F6 covers counts of 1, 18, 22 and
  30, an undated newest merge, and a live pencil reading "21 of the 22".
- **F9, Iris:** `changes`, then built. She scores 390 × 664 at 8.5 against production's 8.0, and
  320 × 568 at 8.0 against 7.5. Nothing above the band moves at 1440 × 900 (a pixel diff against
  production). axe is clean and CLS is 0, with the LCP still text, at every phone window she read.
  She asked for three changes; all are built (decision 4).
- **Budgets:** E23 passes (`/` at 28,122 B gzip against the 28,410 base). No script is added to `/`.
  `pnpm verify` passes on the integrated head.
- **Stop rule:** not tripped. Every pinned phone window keeps every contact link, the LCP is text,
  and CLS is 0.

### Fix round 1 (Lens's Important finding on 618e79f)

- **The finding:** the full-bleed band pushed the contact links below the fold in short and
  landscape phone windows. Phone columns of the /trials sweep with the links below the fold went
  from 1 to 349.
- **The fix (decision 6):** the move now applies only where the links fit: in each of the notes'
  five width bands, at 568, 520, 528, 560 and 600 px tall and above. Below those, the page keeps
  the order from before Fa: the links, then the ship.
- **Below the fold now:** phone columns 0 (main 1), tablet 0, whole sweep 748 (main 749).
  Landscape 667 × 375 and 740 × 360 end their links at 331. Every pinned portrait window keeps the
  move, with its links where they were.
- **568 × 320:** in the un-moved order the dated line cost 18 px and put three links past the fold.
  The line gives way only in windows shorter than 344 to 448 px (by width), which the move never
  reaches. At 568 × 320 the links end at 313.1, against main's 312.8.
- **Checks:**
  - F2 now covers 640 × 460, 752 × 460, 667 × 375, 740 × 360 and 568 × 320, in Full and with WebGL
    refused. All five are red on 618e79f and pass now. At 568 × 320 the margin is 0, since main
    itself has 7.2 px of the 8 px there.
  - W9 now pins the crew line 6 px (±0.5) under the band's foot.
  - B3.2's edge threshold is 0.05, over the shadow's 0.02 tail. The crop mutant is still red.
  - Unused `--narrow-h` is removed.
- **Fix round 2 (Lens on 238b845):** the short-window rule that hid the dated line also matched
  /read's header, so /read lost the sentence at 568 × 320. The rule is now scoped to /'s title
  block, and F4 reads /read at 568 × 320 and 740 × 300.
- **The `test.skip` the scope check lists** (`e2e/phone-ship.spec.ts`, F6) skips F6's fixture sites
  only when `PLAYWRIGHT_BASE_URL` points at a deployment, where this checkout's fixtures can't be
  served. It is the same `FIXTURES_NEED_BUILD` line as `e2e/tablet-window.spec.ts`, and F6 runs in
  CI.

### Kept checks rewritten for the new boxes

The contract mutant (`mutant.md`) and Forge's build turned these red. Each is rewritten with its
assertions kept: J1, J3, J5, J6 and J8; B3.16's E6; W9, W10 and W11; B1.4; B2.3, B2.4 and B2.7;
B3.1 and B3.2; G4; K7; and T3. The /trials fit 3 and 4 words are Iris's, and `lib/trials-sweep.json`
is measured again.

### Retired clauses, for Lens (each with its reason; also in `mutant.md`)

1. **W9, the crew line "6 px under the notes", below 768.** The ship now stands between them. It now
   reads "under the band's box" there, and is kept as written from 768.
2. **B1.4, "letters DWL", below 768.** The contract hides the strip's DWL label below 768. Stations
   0, 5 and 10 stay pinned.
3. **The phone pins in K7, W11, G4 and T3.** Each pinned the links or the sky under the band's old
   place, so they are re-read on the build. From 768 to 1023, K7's drop is now 42 px.
4. **B3.2's "covered pixels on the canvas edge" at 390.** The full-bleed canvas runs past the window,
   and the shadow's faint tail (alpha 0.02 or less, 15 px) reaches the right edge. The clause now
   counts pixels over alpha 0.05 on the layer's edge rows and columns, above the tail, and is still
   red when the layer crops the hull (486 px).
5. **B3.1 and B3.2's title region below 768.** The header's box now spans the band's row, so the
   model's layer is set aside in it. Both now also require each region to have an area. A mutant
   that changes a title glyph's fill is still red (20,647 px).
6. **J1, J5, J6 and J8.** The phone read where the flagship's note stands alone moves from 320 × 568
   to 360 × 640, since 320 × 568 now shows no note (the contract's F3).
7. **B2.3's fill site.** It now drops every merge record from the newest merge's week. Dropping only
   the newest serves the same `/` under the amendment, so the check could never tell the fixture
   from the build.

### Decisions

- **Decision 3, the total is 22:** the contract said 21 while the pencil holds a seat. That would
  read "20 of the 21" over a 22-seat hull with no key on the phone to explain it.
- **Decision 5, Forge's numbers:** 12 px of air over the stations (6 px under 331 wide), production's
  sky kept, and the phone notes' thresholds measured again. They only remove a note, so 320 × 568
  shows none.

### Not verified

- Real phones, Safari, Firefox, a real GPU, and Chrome 111 to 116's fallback (simulated only).
- The whole suite in one run, which is left to CI.

No owner's pick: nothing here is the owner's to decide.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvcJhPKFNuLndFEYCWd
