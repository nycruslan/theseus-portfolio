# Sprint 89 decisions

## 1. The mechanism: a cross-document view transition in CSS (Pixel's spike)

Every key-plan title is a plain `<a href>`, so a press is a full document navigation, and
`@view-transition { navigation: auto }` (inside `prefers-reduced-motion: no-preference`) with a
shared `view-transition-name` moves the drawing with 0 B of script on `/`. Calm and Off, which live
only in localStorage, are skipped by a 194 B inline `pagereveal` handler on the case study, held
before the plate's first frame by `<link rel="expect" href="#plate" blocking="render">`
(`.crew/sprint/89/spike-pixel.md`).

## 2. Pixel's calls on the move (Atlas accepted)

- **The elevation moves, not the figure.** The silhouette is the elevation drawn small, so the
  name `plate-<slug>` sits on the sheet's `.plate-elev`; the title block arrives with the page.
  Nothing else on `/work` is named, so Probe's `WORK_ALSO_NAMED` stays empty.
- **Only where the plate runs across** (`@container plate (width >= 63em)`, windows from about
  1090 px). At 1024 × 768 and on phones the plate is a riser and lands below the fold, so the press
  is a plain navigation there.
- **The page cuts; it doesn't crossfade.** Unpaired captures are hidden or shown at once. The
  opt-in was global as first built; fix round 1 scoped it to `/` and the case studies (`PlateOpens`,
  section 5), so every other navigation isn't a transition at all.
- **Back is a cut, not the reverse move.** `/` restores its scroll, and from a Case studies row the
  plate would fly off the window; a press on a Case studies row is a cut too.

## 3. The strip's Tab order stays (Atlas, Lens's sprint 88 nit)

From 1024 to 1279 under 720 tall, Tab still goes from the contact links to the strip under the
sheet, then up to the revision key, as G12 asked. Reordering it would move the contact links in
the DOM ahead of the key plan, and every system is reachable and in reading order of the markup.

## 4. Iris's two changes ride with Gc (Atlas)

Iris's G23 read was `changes`: the move reads as the drawing opening, but at 1440 × 900 three of
five drawings settled mostly below the fold, and at 1440 × 790 the move carried them out of the
window, worse than a cut. Both her fixes are CSS only and in Gc's scope, since the landing is the
moment: the case study's figures stack in the header's right third from 64rem (G24), and the plate
is named only from 768 px tall (G25).

## 5. Fix round 1: two Log checks in CI (Pixel)

Lens said ship on 1630666, and CI's shard 2 on abc9ad7 failed two Log checks:
- **B5.24, a page error on the Log's pick** ("ViewTransition opt-in disabled"). The global
  `@view-transition` turned every navigation into a transition, and when /log/13 revealed while
  still parsing it was skipped with an uncaught rejection. The opt-in now renders only on `/` and
  the case studies (`PlateOpens` in `components/plate.tsx`); every other page loads plainly again.
- **T37 at 320 × 568, /log/89.** This sprint's own record is the first that is both the newest and
  a chapter step, so its 44 px hand-off row pushed its goal 0.17 px under the fold. Not this
  sprint's CSS, but it would return at /log/111. A 24 px row broke H6's 44 px, so instead the
  newest chapter record sits 10 px closer under its chapter line under 640 px tall (goal at 554).

## 6. Fix round 2: the whole class of aborted transitions (Pixel)

CI's shard 1 on d241e0c failed B4.38 on /crew with the same page error. The root cause: when the
page left has opted in, Chromium 156 hands the landing page a transition; if that page hasn't
opted in (or reveals before its opt-in resolves), the transition is skipped before `pagereveal`
and its `ready` rejects unhandled, where the page can't catch it. On d241e0c 24 of 24 mapped exits
from `/` and a case study raised it, and the case study's own Calm/Off skip did too.
- Every page but `/` carries a 159 B guard (`components/transition-guard.tsx`, after the skip
  link) that prevents only rejections whose DOMException reads "Transition was aborted" or
  "Transition was skipped"; anything else still reports.
- `/` needs none: the case study skips every transition out of itself in `pageswap`, and skips a
  traversal onto itself, which also settles Lens's Forward nit.
- Budget: `/` adds 0 B; a case study adds 477 B inline over main, under G21's 600 B.
- Proof: a stress run over link, Back and Forward exits to /crew, /log, /trials, /ask and /read in
  Full and Calm, 0 page errors; the whole suite, 496 passed; `pnpm verify` passes.

## 7. Lens's Important on 0fa73d5: G21's baseline (Probe)

G21 compared every page against the 404, which now carries the 159 B guard itself, so it couldn't
catch the guard landing on `/` and under-counted a case study. Probe's fcbeb53 subtracts the
404's guard (main's 243 B baseline), requires no guard on `/`, and counts a case study's guard in
its 600 B. On the head `/` adds 0 B and a case study 477 B; the mutant that puts the guard on `/`
turns both clauses red.
