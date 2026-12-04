# Sprint 93 (Ub): the contract mutant (Probe)

**The mutant.** A scratch copy of `sprint/93-the-wake` at ffb230b with three edits, built once and
served by the unedited suite (`PLAYWRIGHT_PREBUILT=1 PLAYWRIGHT_PORT=3341 pnpm exec playwright test`,
the e2e/ of ffb230b, 2 workers):

1. `components/sheet.tsx`: `<Foot>` moved from between `<Model>` and `<TitleBlock>` to between
   `<TitleBlock>` and `<Particulars>` (U14).
2. `components/sheet.tsx`: a bare `<div data-wake="" aria-hidden="true" data-from=… data-to=…/>`
   after `<FootRecord>`, before `<Revisions>` (after `.foot`, before `#revisions`, never between
   `[data-plan]`, `[data-model]` and `.foot`).
3. `app/globals.css`: the five `main > [data-model] + .foot` selectors rekeyed to
   `main > header + .foot`, so the row is drawn where it was (ruling-iris.md 2.2). Without this a
   bare move would only report the CSS it leaves behind.

**Result:** 489 passed, 7 failed in 1.3 h. Each red was rerun on an unmutated build of ffb230b
(and the three not listed, on the mutant again).

## Reds the contract lists (rewritten in probe/93)

| Check | Red on the mutant | Base |
|---|---|---|
| B3.16 (`motion.spec.ts:431`) | "the shown slot between [data-model] and main > header" at 320 and 390 | green |
| W10 (`phone-window.spec.ts:730`) | "the shown slot in main between [data-model] and the title block" at all 8 phone windows | green |
| B2.3 (`sheet.spec.ts:341`) | "the motion slots and the shown one's place" at 320 and 390 | green |

## Reds the contract didn't list (back to Quill before any edit)

Both are U14's own consequence: below 768 Read as page and the three motion buttons now come after
the contact links in Tab order, so two kept checks that count or bound Tab stops through that
stretch go red. Neither is a page bug; each needs a rewrite with the same assertions.

1. **B3.22** (`motion.spec.ts:1424`), at 390 × 844 only: "Tab reaches Read as page" fails. It
   presses Tab at most 8 times from the top of the page; below 768 Read as page now sits after the
   bar's links, the name's links and the five contact links, past 8. The six reds after it ("the
   three Tab stops after Read as page", the ring, Shift+Tab from Off, Space on Calm, Enter on Off,
   theseus:motion stored) all follow from never reaching it. Green on base; red again on a rerun on
   the mutant. **Proposed rewrite, same assertions:** reach Read as page by its neighbour (focus
   the last contact link, then Tab), as memory's rule for Tab checks says, instead of a count.
2. **P7's G12 clause** (`particulars.spec.ts:1723`), at 390 × 844 in light (and dark, which the
   soft assertion would show next): "Tab from the last contact link reaches the five in order"
   fails, because Read as page, Full, Calm and Off now come between GitHub and the key plan's first
   system. Green on base; red again on a rerun. **Proposed rewrite, same assertions:** below 768,
   Tab from Off (the row's last stop) reaches the five in order; at 1440 × 900 and 1024 × 768,
   unchanged.

**Atlas's decision:** both follow from U14, which the contract and Iris's ruling set, so they are
rewritten with the same assertions, for Lens to accept. The reason for both: U14 moves the
controls between the links and the particulars below 768.

- **B3.22** (`motion.spec.ts:1645` after the rewrite): below 768 the walk to Read as page starts
  at the last contact link, its neighbour; at 1440 it starts as before. Its assertions and its
  8-press bound are unchanged.
- **P7's G12 clause** (`particulars.spec.ts:1732`): below 768 the walk to the five systems starts at
  Off, the row's last stop; at 1440 x 900 and 1024 x 768 at the last contact link as before. Its
  assertions are unchanged; the title and the message say where the walk starts.
- Both pass on the mutant build (which has U14's order) with the rewrite: B3.22 and P7 green.

## Reds that aren't the mutant's

- **K7** (`keel.spec.ts:1390`, `/crew`): "layout shift over load plus 2 s at 1440 x 900 on the
  default server". Green on base and green on a rerun on the same mutant build: a shift under the
  machine's load during the 1.3 h run, on a page Ub doesn't touch.
- **T37** (`log-fold.spec.ts:73`): timed out at 90 s on the mutant, and four of its windows timed
  out the same way on base while the mutant suite shared the 4 cores. Load, not the change; CI
  runs it at its own pace.

## Not covered

- The mutant has no wake drawing, so it can't show reds that only the drawing's boxes cause (B3.1's
  canvas hand-off risk the contract names, W16's and W3's plank boxes, axe on the wake). Forge's
  build meets those; the U checks and the kept suite run on it.
