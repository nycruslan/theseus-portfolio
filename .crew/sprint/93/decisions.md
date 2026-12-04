# Sprint 93 decisions

## Atlas's rulings on the oracle

Probe's oracle and Forge's page both implement these rules, word for word (STATE.md: a rule two
places implement is briefed to both). Where the contract leaves a choice, these settle it.

1. **Weeks.** A week runs [Monday 00:00 UTC, next Monday). Crest m stands at each Monday with
   from < m <= to; its `data-merged` counts records with time in [m, m+7d). The first partial week
   (12 Oct) has no crest. Untimed strokes count in the stern's week.
   - "N merged" is lettered for each drawn crest week with merges except the newest week (the one
     holding the stern), and except the oldest drawn week when weeks fold; there, "N earlier, from
     13 Oct" takes its place. That week's crest, strokes and date stay (C).
   - Newest first, a week's "N merged" is lettered only when its crest stands at least 48 floor
     units from the last count lettered (D). "none merged" is outside that rule: always lettered,
     and never the last count for the next (Probe's reading, agreed).
   - "none merged" is lettered for each drawn week with m+7d <= to and no records.
2. **The time map**, per drawing, in floor units: r(t) = F * (to - t) / (to - far), F the floor (520,
   360, 200, 96), far the first merge when nothing folds or the oldest drawn crest's Monday when
   weeks fold. The stern sits at the apex (r 0) and the far end at r = F. The fold's dash-dot runs on
   24 past F (12 on the 96 floor, E). U10's "scaled to R +/- 1 px" reads that far end.
3. **The fold**, oldest first: try far = the first merge, then each Monday oldest to newest; take the
   first that fits. It fits when consecutive crests are >= c apart (24; 16 on the 96 floor) and every
   week holds its strokes at pitch d (3; 2 on the 96 floor): (n-1)*d, plus d for each bound that is a
   crest. A week's bounds are its crests; the newest week's near bound is the apex (r 0, no pitch from
   it), and when nothing folds the first week's far bound is r(from) = F (no pitch from it).
   `data-earlier` = records with time < far.
4. **A stroke's place.** In its week, sorted newest first (A: among equal times, and among untimed
   strokes, the higher sprint number sits nearer the apex; untimed have t = to), x minimises
   sum (x - r(t))^2 with x[j+1] - x[j] >= d, x >= the near bound (+ d if a crest) and x <= the far
   bound (- d if a crest): PAVA on r(t_j) - j*d, clamped to [lo, hi - (n-1)*d]. Compared with the
   page in screen px at scale R/F, within 0.5 px.
5. **Dates**, in floor units: every no-merge Monday is lettered; then crests newest to oldest, a
   Monday is lettered unless it is within 66 of the last one lettered or within 70 of a no-merge
   Monday, or (B) its r < 24, where it would run into the strip's "Half-breadth plan" at the apex. No
   no-merge Monday is ever that close. Text: `dayWords(Monday, year of the newest record)`. The far
   end's lettering ("13 Oct" / "N earlier, from 13 Oct") is outside the rule.
6. **The apex** is (ox, hbY) of the shown strip's viewBox (WIDE 76, 406; NARROW 20, 190) through its
   svg's screen CTM. The text edge is `main > header`'s left from 1024. Room astern = apex x - text
   edge. Band top = `[data-plan]`'s top border edge.
7. **Reads.** Each crest and stroke is SVG geometry (getPointAtLength through getScreenCTM): a crest
   is `[data-week]`, its points all at one radius from the apex, its arm end at 19°28' +/- 0.25; a
   stroke's centre is its geometry's midpoint, on the arm.
8. **The fill** is shown end to end: a feed site whose `.crew/sprint` is a scratch copy with the
   newest two `merge.json` removed, the fixture's `last` naming the newest sprint (its PR) with
   another `mergedAt`. The newest stroke carries that `data-at`; the second newest is `data-untimed`.
   A down site on the same folder has both untimed.
9. **The phone (E, U13)** draws only where 360 <= W < 768, height < calc(220px + 29rem) and
   W >= calc(140px + 13.69rem): at 390 x 664, 393 x 659, 375 x 548 and 360 x 640, and nothing at
   320 x 568, 390 x 844 and 412 x 780. There Ua's strip is at its 224 px floor (14rem), and:
   - it right-aligns, its lettering's end on the text edge, and drops 12 px so its stations stand
     6 px under the controls row, taking the 12 px from the air under the half-breadth caption, so
     the band's height doesn't change and W9's 149 px floor holds;
   - the Profile caption goes;
   - R_phone = min(room astern - 12, the height that keeps the caption 4 px clear of the far end's
     marks);
   - on the 96 floor the fold's run-on is 12 floor units.
10. **"19°28'"** (F) is lettered above the arm by the apex only when it meets no count, judged at
    floor scale. The contract doesn't letter or check it.
