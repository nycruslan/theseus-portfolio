# Sprint 93 decisions

## Atlas's rulings on the oracle

Probe's oracle and Forge's page both implement these rules, word for word (STATE.md: a rule two
places implement is briefed to both). Where the contract leaves a choice, these settle it.

1. **Weeks.** A week runs [Monday 00:00 UTC, next Monday). Crest m stands at each Monday with
   from < m <= to; its `data-merged` counts records with time in [m, m+7d). The first partial week
   (12 Oct) has no crest. Untimed strokes count in the stern's week.
   - "N merged" is lettered for each drawn week with merges except the newest week (the one
     holding the stern), subject to D. When weeks fold, "N earlier, from 13 Oct" is lettered in
     addition, never in a count's place; when nothing folds, the far end reads "N merged, from
     13 Oct", the first week's count with the start date (C', replacing C, from Iris's early read,
     `review-iris.md` 1). The lettered counts, the far end's number and the newest week's strokes
     make the foot's count.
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
10. **The angle (F', replacing F):** no construction arc and no "19°28′" in the drawing, where a
    figure by the apex read as the newest week's count and its arc as a crest (`review-iris.md` 2).
    The caption's head reads "Wake, in plan, at 19°28′".

## Forge's amendment to C': the fold label's place, by the room astern of the far crest

Iris placed the fold's words two ways: beside the oldest count (right-aligned, ending 6 px short
of it, 4 px over the run-on's end) where the height limits R, and a line above it (from the
run-on's end, 4 px over the count) where the width does. C' chose between them by which bound
limits R. Measured on Forge's build (room = text edge to the far crest's arm end; depth = the far
end under the band's top), that choice puts the label where it doesn't fit:

| Window | R limited by | Room left of far crest | Far end under top | Beside fits | Above fits |
|---|---|---|---|---|---|
| 1366 x 625 | height | 335 | 74 | yes | no |
| 1366 x 595 | height | 466 | 74 | yes | no |
| 1088 x 524 | height | 412 | 74 | yes | no |
| 1440 x 900 | height | 78 | 74 | no | no |
| 1440 x 700 | height | 149 | 74 | no | no |
| 1056 x 630 | width | 48 | 82.8 | no | yes (6.9 px under the caption) |
| 1024 x 768 | width | 38 | 196 | no | yes |

So a container query on that room chooses (.wake-fit, app/globals.css "The wake"): beside the
count where it is 184 px or more, above it otherwise. Atlas took it. Probe's U12 holds the places by
overlaps only.

"Beside" moved down a line from Iris's place, onto the count's line, ending 4 px short of the
run-on's end (Forge, after Probe's U12). U12 boxes text by its range rects, 16 px tall for a 13 px
line in the face, so the caption needs its 1.25 leading (at 1.15 its two parts met), and with its
first line on Profile's, its text ends at 354.8 at 1366 x 625. Iris's place, 4 px over the run-on's
end, puts the fold's text at 356.5: 1.7 px, not her 5. On the count's line it starts at 366.8, 12 px
under the caption, and the run-on leads from the words to the crest and its count. The room it
needs grows by the run-on's width (up to 35 px), so the threshold is 184 px, not 160.

**Follow-up, with Uc, before 1440's 520 floor folds** (about two weeks at today's pace): at
1440 x 900 neither placement fits once that floor folds, since the far crest is 78 px from the text
edge and on the 74 px line under a two-line caption. A third would: on the oldest count's line,
starting 6 px after it, which needs no room astern or above (the next count stands a line lower, by
D's 48). Atlas held it for Uc, since no window folds there today and it would ship untested.
