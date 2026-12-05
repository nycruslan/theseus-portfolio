# Sprint 94 (Uc): W6's narrowed motion check, and its mutants (Probe)

**The narrowing.** W6 (`e2e/window.spec.ts`, `watchSheet`) records every animationstart and
transitionrun outside `[data-model]` on a cold Full visit to `/` at 1366 x 625 and 1536 x 715, and
the animations running at load and 2 s after load. Since Uc it admits one thing, in all three: the
`wake-ink` animation on an element matching `[data-wake] [data-sprint]` (a wake stroke). Anything
else, on a stroke, a crest or anywhere outside the model, still fails.

**The inking's own bound.** The admitted inking is held to its span as scheduled: the earliest
`wake-ink` `startTime` to the latest `startTime + getComputedTiming().endTime`, read at every
stroke's animationstart, at load and 2 s later, must be at most 1400 ms (Pixel's 1.2 s and a
margin). Two reasons:

- Not against load (Atlas, after Iris's note): the loft starts on an idle callback after the model's
  chunk, 450 to 600 ms after load here, so on a loaded CI runner a correct 1.2 s inking could end
  past 2 s after load. The span doesn't move with the machine: 1184 ms at 1366 x 625 and 1189 ms at
  1536 x 715 on every run (1 s x (n - 1) / n + 200 ms).
- Scheduled, not observed: in headless Chromium (software GL) the loft stalls and ends at `still`
  about 300 to 400 ms in, cancelling the inking (`animationcancel` 750 to 1370 ms after load), so a
  read of what is running never sees an inking that is too long. M3 passed W6 before this read.

**The mutants.** Each is CSS appended to `app/globals.css`, built and served fresh, run as
`PLAYWRIGHT_PORT=3341 pnpm exec playwright test e2e/window.spec.ts -g W6`, then
`git checkout app/globals.css`. Results on the final W6:

| Mutant | CSS | W6 |
|---|---|---|
| M1, a crest inks too | `.sheet > [data-model][data-state="lofting"] ~ .wake [data-week] { animation: wake-ink 200ms backwards }` | red: "animation or transition events but the wake's inking", `animationstart wake-ink on <path[data-week]>`, both windows |
| M2, a second animation on the strokes | the stroke rule as `animation: wake-ink 200ms backwards, wake-twin 200ms backwards` (`wake-twin`: opacity 0.5 to 1) | red: `animationstart wake-twin on <path[data-sprint]>`, both windows |
| M3, the inking lasts 3 s | the stroke rule plus `animation-duration: 3s` | red: the span, 3984 and 3989 ms against at most 1400 |
| M4, the inking outlives the loft | the stroke rule keyed to `lofting`, `still` and `settled`, `wake-ink 3s` | red: the span, 3984 and 3989 ms |

**Base:** W6 green 3 of 3 (`--repeat-each 3`) on the branch with this e2e/.
