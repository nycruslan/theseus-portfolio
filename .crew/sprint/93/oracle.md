# Sprint 93 (Ub): the readings Probe's oracle implements (accepted by Atlas, briefed to Forge)

Where the contract leaves a choice, `e2e/wake.ts` reads it this way. Atlas accepted all eight on
4 Dec 2026 and relayed them to Forge word for word.

1. **Weeks.** A week runs [Monday 00:00 UTC, next Monday). Crest m stands at each Monday with
   from < m <= to; its `data-merged` counts records with time in [m, m+7d). The first partial week
   (12 Oct) has no crest. "N merged" is lettered for each drawn crest week with merges except the
   newest (the week holding the stern); "none merged" for each drawn week with m+7d <= to and no
   records. Untimed strokes count in the stern's week.
2. **Time map,** per drawing, in floor units: r(t) = F × (to − t) / (to − far), where F is the
   floor (520, 360, 200, 96) and far is the first merge when nothing folds, or the oldest drawn
   crest's Monday when weeks fold. So the stern sits at the apex (r 0), the far end (the first
   merge, or the oldest drawn crest) at r = F, and the fold's dash-dot runs on 24 px past F. U10's
   "scaled to R ± 1 px" reads that far end: the oldest drawn crest's radius, or the fitted r(from)
   when nothing folds.
3. **The fold, oldest first:** try far = the first merge, then each Monday oldest to newest; take
   the first that fits. It fits when consecutive crests are at least c apart (24; 16 for the 96
   phone floor) and every week holds its strokes with pitch d (3; 2 for 96): required (n − 1) × d,
   plus d for each bound that is a crest. A week's bounds are its crests; the newest week's near
   bound is the apex (r 0, no pitch from it), and when nothing folds the first week's far bound is
   r(from) = F (no pitch from it). `data-earlier` = records with time < far.
4. **A stroke's place:** in its week, sorted newest first (ties and untimed by sprint number;
   untimed have t = to), x minimises Σ (x − r(t))² with x[j+1] − x[j] >= d, x >= the near bound
   (+ d if a crest) and x <= the far bound (− d if a crest). That is PAVA on r(t_j) − j × d, clamped
   to [lo, hi − (n − 1) × d]. Compared with the page in screen px at scale R / F, within 0.5 px.
5. **Dates,** in floor units: every no-merge Monday is lettered; then crests newest to oldest, a
   Monday is lettered unless it is within 66 of the last one lettered or within 70 of a no-merge
   Monday. The text is `dayWords(Monday, year of the newest record)`. The far end's lettering
   ("13 Oct", or "N earlier, from 13 Oct") is outside that rule.
6. **Where things are.** The apex is (ox, hbY) of the shown strip's viewBox (WIDE 76, 406; NARROW
   20, 190) mapped by its svg's screen CTM. The text edge is `main > header`'s left from 1024. Room
   astern = apex x − text edge. Band top = `[data-plan]`'s top border edge.
7. **Reading the marks.** Each crest and stroke is read as SVG geometry (`getPointAtLength` through
   `getScreenCTM`): a crest is `[data-week]` or the geometry inside it, its points all at one
   radius from the apex, its arm end at 19°28′ ± 0.25°; a stroke's centre is its geometry's
   midpoint, on the arm.
8. **The fill (U9) is shown end to end,** not through a reader export: a feed site whose
   `.crew/sprint` is a scratch copy with the newest two `merge.json` removed, the live fixture's
   `last` patched to name the newest sprint (its PR) with another `mergedAt`. The newest stroke must
   carry that `data-at`; the second newest is `data-untimed`. A down site on the same folder has
   both untimed. So no reader API needs agreeing.

## Amendments (Atlas, from Forge's trace; built into the oracle word for word)

- **A. Ties (rule 4):** among strokes with equal time, and among untimed strokes, the higher sprint
  number sits nearer the apex.
- **B. Rule 5 gains:** a Monday with r < 24 (floor units) is not lettered. No-merge Mondays are
  never that close, so they stay always lettered.
- **C. Rule 1 reads:** "N merged" is lettered for each drawn crest week with merges except the
  newest week, and except the oldest drawn week when weeks fold; there, "N earlier, from 13 Oct"
  takes its place. That week's crest, strokes and date stay.
- **D. Counts, added now:** newest first, a week's "N merged" is lettered only when its crest
  stands at least 48 floor units from the last count lettered. (Probe reads "none merged" as
  outside this rule: always lettered, and not a "last count" for the next.)
- **E. The phone (U13)** draws only where 360 <= W < 768, height < calc(220px + 29rem) and
  W >= calc(140px + 13.69rem): it draws at 390 × 664, 393 × 659, 375 × 548 and 360 × 640, and
  nothing at 320 × 568, 390 × 844 and 412 × 780. Its strip right-aligns, drops 12 px into the air
  under the half-breadth caption (band height unchanged), the Profile caption goes where the wake
  draws, R_phone = min(room astern − 12, the height keeping the caption 4 px clear of the far
  end's marks), and on the 96 floor the fold's run-on is 12 floor units, not 24.
- **F.** "19°28′" is lettered above the arm by the apex only when it meets no count, at floor
  scale; it is not checked (beyond U12's type, colour and overlap rules, which hold every letter).

## Iris's early read (Atlas, replacing C and F; built in word for word)

- **C'.** Every drawn week with merges except the newest is lettered "N merged" (subject to D's
  48-unit spacing). When weeks fold, "N earlier, from 13 Oct" is lettered in addition, never in a
  count's place: where the band's height limits the wake, right-aligned ending 6 px left of the
  oldest count on its line; where the width limits it, one line above the oldest count. Choose
  between them with a container query on the wake box's proportions, no script. When nothing
  folds, the far end reads "N merged, from 13 Oct" (the oldest week's count with the start date),
  not a bare "13 Oct".
- **F'.** No construction arc and no "19°28′" label in the drawing. The caption head reads "Wake, in
  plan, at 19°28′".
- **The sum (U12).** The lettered counts plus "N earlier" (or the far end's "N merged") plus the
  newest week's strokes equal the foot's count, asserted for every drawing where D's spacing drops
  no count (all of today's). Where D drops one, the check notes it as a gap for Atlas instead.
  Dates' 66/70 spacing stays in floor units (rule 5). The far end's two placements are Iris's eye;
  U12 holds them by its overlap and band rules only.

## Fix round 1 (Atlas's rulings on Lens's review of 50c6a39; built in word for word)

- **R1.** The newest, partial week leaves the fold test. Its crest stands at r = max(r(its Monday),
  n × d), where n is its stroke count, so it always holds its strokes at pitch d. Its strokes are
  placed by rule 4 between the apex (no pitch from it) and that crest (d from it). The fold test
  (rule 3) checks every other week's pitch as before, and the crest spacing c between that crest
  and the next older one as before. "Untimed" strokes still count in the newest week.
- **R2.** The sum wins over D. A drawing fits (rule 3) only if, after D, every week with merges but
  the newest is lettered, so D never drops a count. Then a drawing that would need D to drop one
  folds further instead. U12 asserts the sum at every drawing, with no annotation fallback.
- **R3.** (Forge's) Where neither "beside" (room astern of the far crest >= 184 px) nor "above"
  fits, the fold's words sit on the oldest count's line, starting 6 px after the count's end. U12's
  overlap rules hold it.
- **R4.** U12 reads, at 1440 × 900 and 1440 × 700, the live fixture told an hour past the 520
  drawing's fold point (`foldPoint` in e2e/wake.ts: 2026-12-05 17:16 UTC on 4 Dec's records), and
  the live fixture told at 01:00 UTC on the Monday after the newest record, on a records copy
  without the newest two merge.json, `last` naming the newest at 00:30 and the second untimed (two
  merges that week). Each drawing's `data-earlier` must be the oracle's fold. Both run inside B2.3,
  so the count stays 496.
