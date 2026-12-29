# Sprint 132: the kept checks Va retires, rewrites or re-records (Probe, for Lens)

Every row was run against the real build, 153c70c (forge/132's 3068a40 merged), on a `next start`
of that tree, never against the contract mutant. "Retired" means the behaviour is gone from the page.
"Rewritten" means the assertion keeps its strength but reads the page's new terms. "Re-recorded" means
a pinned number was read again on the build, with the reason given.

## Retired

| Host test | The clause | Why its behaviour is gone |
|---|---|---|
| `home-plank.spec.ts` S2 | While live, the agent's own line in its role form, shown within 72 characters from 1366 and 51 at 1024; a line of 52 to 72 marked `data-face-wide`; past its cap, no shown line | Sprint 130's gap 6 (contract VA8): the live face lettered the crew's own Bash descriptions ("Quill: Collect the chunk sizes each sprint reported") in a jury's first window. The command line leaves `/`. Each answer shaped for the caps now asserts no `[data-face-line]`, none marked wide and none shown while live. Open's health line keeps the caps |
| `e2e/face.ts` `faceFor` (the oracle) | Live `line` = the role form the run's `now` names, within the caps | The same, gap 6. Live `line` is null. Open keeps the health line |
| `pen-live.spec.ts` V1, V3 and V5 at 1440, 1366 and 1024 | "the agent's line" served, after B, swapped A to B, and down to live, equal to the role form | Gap 6, through the oracle. The same clauses now hold that no line is shown live, through `faceFor`. B still differs from A by its names (V1) |
| `phone-ship.spec.ts` F5 | "the first sentence in --muted" in the column and split forms | There is no first sentence there any more. The caption reads "The Theseus is this site." and the since sentence (VA8). In the wide form the clause "each plank numbered for its sprint." takes the muted place, and F5 holds it there |

## Rewritten with the same strength

| Host test | Before | Since Va |
|---|---|---|
| `home-plank.spec.ts` S1, S2 | `[data-face-n]` in both forms' HTML equals N, and "the number as laid out" equals N | No `[data-face-n]` in either form; the title's `[data-title-n]` equals N (the title carries the face's number, contract S1 and S3) |
| `home-plank.spec.ts` S5 | One laid-out line per `[data-strip-line]` | Below 768, unchanged. From 768 to 1023 the title carries the strip's boxed number, so its lines run in one row with a dot drawn between them (153c70c at 768 × 1024: "Drawn Forge · Checked Lens · Merged on the checks alone, 28 Dec"). The strip's place reads past the title, which stands between the notes and the strip (VA6) |
| `e2e/face.ts` `stripRead` | `place.after`: the strip's previous sibling is `[data-notes]` | The same, read past `[data-title]` |
| `e2e/ship.ts` `shipOf().caption` and `shipKeyRead` | One caption, read by `textContent` | `captionAt(form)`: in the wide form "The Theseus is this site," and "each plank numbered for its sprint. Since …"; in the column and split forms "The Theseus is this site." and "Since …" (VA8, Iris's frames). Words are read as shown: text whose element has no box (the other form's comma, stop or clause, `display: none`) drops out, as it does for a screen reader. The body's paragraph colour is read for "the body in --muted" |
| `phone-ship.spec.ts` F5, F6; `phone-window.spec.ts` W9 (E2); `plan.spec.ts` B1.8; `sheet.spec.ts` B2.3 | `ship.caption` | `ship.captionAt(--band-form)`, as the band's form is computed on the page at each window |
| `full-size.spec.ts` FS3 (the caption in the column form) | The caption's sentence keeps two lines | One line: the first sentence left, and the since sentence fits on one line even at its widest, 11 px or more from the rule (153c70c) |
| `full-size.spec.ts` FS5 | The opened face lies where the closed face stands (1 px) | Where the closed face stood before Va (e02fe96: 41, 419.2 at 1440 × 900; 928, 363.3 at 1366 × 625; 41, 458.2 at 1024 × 768), with the title hidden while it is open. Atlas's ruling, Forge's call with Iris's OK: "the open face keeps today's place" |
| `phone-window.spec.ts` W9 | From 768 to 1023 the strip stands 6 px under the band's box | The title stands 6 px under the band's box and the strip under the title, 0 to 6 px (153c70c: 2.0). Below 768, unchanged |
| `laid-open.spec.ts` X4 (Z2's order under the band) | The strip stands 6 px under the band | The title 6 px under the band, then the strip 0 to 6 px under the title, then the since line under the strip |

## Re-recorded

| Host test | Pin | Before | Since Va | Why |
|---|---|---|---|---|
| `phone-ship.spec.ts` F5 `CAPTION_LINES` | the caption paragraph's lines | 1, 2, 5 | 1, 1, 3 (1440, 1366, 1024) | The first sentence left (VA8) |
| `phone-window.spec.ts` W11 `FA_HEIGHTS` | `main > header`'s height at 792 × 575 and 768 × 1024 | 558.9, 682.1 | 575.3, 698.5 | From 768 to 1023 the title's line joins the header's rows, under the band and over the strip. The band and the foot hold, and below 768 the title is `display: none` |
