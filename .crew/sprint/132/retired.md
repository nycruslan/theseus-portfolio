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
| `e2e/face.ts` `restFace` (S1, S2, V1, V2 and V5 through `wordsHold` and `wordsTrue`) | As shown: the signature at every form, and how it merged, ending "· signed by his AI crew" from 1366 outside the column form | By the band's form (Iris's rulings, Forge's 5dff107): "· signed by his AI crew" is shown nowhere (the title says whose it is; it stays in the HTML, which `merged` still reads); wide: the signature, and "Merged on the checks alone · Laid 28 Dec, 20:08 UTC"; column at rest: no signature, and "Laid …" alone; split: the signature, and "Laid …" alone; with no laid time, how it merged in every form. `signedAt` and `mergedAt` read the form |
| `sheet.spec.ts` B1.6 (the hover loop) | Hovers every shown link but the skip link and Off's press links | Also skips a link whose pointer-events is none: from 1024 the face's door takes no pointer, the keyboard's alone (Iris's call), so "main intercepts" a hover on it as it does on a press link. Its ring is the Tab walk's, unchanged |
| `strake-fade.spec.ts` MK7 (`numberPaint`) | Hides every element outside the drawing, the door and the strip whose own text is N | Also leaves out `[data-title]`: the title's boxed N is the title's, not the strake's number. FS5 holds the title hidden while a face is open, so the two never paint at once |
| `live-door.spec.ts` MK6 | Focused from 1024, the door shows its own number on the film | Focused from 1024 during a run, the title's box shows the door's whole name "Open N": in ink on the film, at least the box's size, centred on it, the ring round it (Iris's ruling; the title names another plank while live) |
| `laid-open-motion.spec.ts` Q6 | The door clicked by the mouse 10 frames into the replay | From 1024 the door takes no pointer, so the press is made the two ways a visitor has, each on its own first visit: the mouse on a plank with a face where the 3D picks it (aimed on a tab at rest, as Q8's press is), and Enter on the focused door. Every clause after the press is unchanged |
| `phone-window.spec.ts` W9 (`drawingReads`) | A plank's box is its path's own rectangle | A plank is read as painted: its box cut by the box of the hull's clip-path on it or an ancestor (`plan-narrow-hull`). On 87ba1b4 the close-out seats 132 on 0.0, the stern's top strake, for the first time the frame's held seat in the top row. That plank's rectangle (M20 30H104.2V54H20Z) runs 1.7 px above the band's top at 390 × 844 (417.6 against 419.3; 292.8 against 293.4 at 360 × 560), while the hull's clip paints it from 434.1 (307.8). Every top-row rectangle does this. Still red when the hull truly paints outside: with the clipped `g` moved 40 px up, plank 0.0 reads as outside [data-plan] and clipped at every phone window. Forge's diagnosis, verified on 87ba1b4 |

## Re-recorded

| Host test | Pin | Before | Since Va | Why |
|---|---|---|---|---|
| `phone-ship.spec.ts` F5 `CAPTION_LINES` | the caption paragraph's lines | 1, 2, 5 | 1, 1, 3 (1440, 1366, 1024) | The first sentence left (VA8) |
| `phone-window.spec.ts` W11 `FA_HEIGHTS` | `main > header`'s height at 792 × 575 and 768 × 1024 | 558.9, 682.1 | 575.3, 698.5 | From 768 to 1023 the title's line joins the header's rows, under the band and over the strip. The band and the foot hold, and below 768 the title is `display: none` |
