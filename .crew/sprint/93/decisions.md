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

**Follow-up, with Uc, before 1440's 520 floor folds:** at 1440 x 900 neither placement fits once
that floor folds, since the far crest is 78 px from the text edge and on the 74 px line under a
two-line caption. A third would: on the oldest count's line, starting 6 px after it, which needs no
room astern or above (the next count stands a line lower, by D's 48). Atlas held it for Uc, since
no window folds there today and it would ship untested. Lens's review overturned both halves (fix
round 1, R3 and R5, below): it comes into this PR.

## Fix round 1 (Lens on 50c6a39)

Atlas's rulings, binding for the page and the oracle, word for word:

- **R1.** The newest, partial week leaves the fold test. Its crest stands at r = max(r(its Monday),
  n × d), where n is its stroke count, so it always holds its strokes at pitch d. Its strokes are
  placed by rule 4 between the apex (no pitch from it) and that crest (d from it). The fold test
  (rule 3) checks every other week's pitch as before, and the crest spacing c between that crest
  and the next older one as before. "Untimed" strokes still count in the newest week. (Lens: a
  merge just after Monday 00:00 UTC folded nearly the whole record, e.g. sprint 58 at Mon 9 Nov
  00:55.)
- **R2.** The sum wins over D. A drawing fits (rule 3) only if, after D, every week with merges but
  the newest is lettered, so D never drops a count. Then a drawing that would need D to drop one
  folds further instead. U12 asserts the sum at every drawing, with no annotation fallback. (Lens's
  nit; Iris's must.)
- **R3.** The third fold-label placement comes into this PR. Where neither "beside" (room astern of
  the far crest >= 184 px) nor "above" fits, the fold's words sit on the oldest count's line,
  starting 13 px after the count's end (6 px as first ruled; amended to 13 on Iris's read of
  c207f4b, below). You choose which of "above" and "after" applies by container
  query on measured room, with no script, and record the thresholds in decisions.md. (Lens: at
  1440 x 900 the 520 drawing has 1.4 floor units of margin. Once the feed's clock passes about
  5 Dec 17:16 UTC it folds, into a label that overlaps the caption.)
- **R4.** A check for the folded 1440 (Probe's). U12 reads a folded 1440 x 900 and 1440 x 700: a
  told fixture whose asOf is past the 520 drawing's fold point, or a records folder whose newest
  merge is. Also read a fixture whose stern is a Monday at 01:00 UTC with one or two merges that
  week. That one is R1's case: it must not fold beyond what the older weeks need.
- **R5.** Correct the "about two weeks" estimate: the page checks pitch in floor units, so 1440
  folds as soon as the 19 Oct week's 22 strokes lose their pitch.

**R5's correction.** The estimate above was wrong. The 520 drawing folds as soon as the 19 Oct
week's 22 strokes need more than a week's length at the floor ((22 + 1) × 3 = 69 units), which they
lose as the stern moves on: about 5 Dec 17:16 UTC by Lens's count, a day after the record's newest
merge, not two weeks.

**R2 and the phone (Forge's reading).** D letters counts, and the 96 floor letters none, so R2's
test applies to the lettered floors (520, 360, 200) only.

**R3's thresholds, as built (Forge).** The fold's words ride inside the oldest drawn count's letter,
so each place is measured from its box, and two containers at the room's origin pick:
- **beside**, where `.wake-fit` (the text edge to the far crest's arm end, `ax - 25px - 0.942809 R`)
  is 184 px or more: on the count's line, ending 4 px short of the run-on's end;
- **above**, otherwise where `.wake-deep` is 7 px or more: from the run-on's end, a line over the
  count and 4 px clear of it. `.wake-deep` is the far end's depth under the band's top
  (`ay + 1px - R / 3`) less the 34 px from the words' top to the arm (the count's 13, 4, the words'
  13, 4) and the caption's foot: 43.875 px for two lines (19.5 px to the first line's middle, then
  16.25 a line), and 16.25 more where the caption's width (`ax - 49px`) is under 400 px, where its
  sentence (about 382 px) can wrap to a third line. 7 px keeps the words' text 5 px under the
  caption's (Iris), since a 13 px line's text box overhangs its 13 px box by 1.5 px each way;
- **after**, otherwise: on the count's line, starting 13 px after the count's end.

Where the oldest drawn crest is the newest week's, which carries no count, an empty slot a line tall
stands at its arm end and the words ride on it. Measured on Forge's build with a temporary record
merged at 5 Dec 20:00 (the 520 drawing folded by one week): after at 1440 x 900, 1440 x 700 and
1056 x 630, each starting 6.0 px after its count (before the amendment below); beside at
1366 x 625; above at 1024 x 768.

**Iris's read of c207f4b (Atlas).** She shipped it at 8.7, all three places true and U16 passing
folded and unfolded, with one should taken before the merge, since a folded 1440 is the default
from 5 Dec 17:16 UTC: the fold's words are all graphite in every place, "N earlier" included (ink
means a drawn week's count), and "after" starts 13 px past the count, not 6, so "22 merged" and
"9 earlier" stop reading as one phrase. R3 above is amended to 13 px.

## Fix round 2 (Lens on ca15345)

- **The Feed type's comment** (lib/crew-run.ts) said the browser never gets the feed. /crew hands
  its whole crew to CrewLive (app/crew/page.tsx), so the first read's is in that page's flight
  data: a clock and a merge time the feed already tells. The comment now says so; /crew stays out
  of scope (Atlas).
- **Iris's should** on c207f4b, above: the fold's words all graphite, "after" at 13 px.

**U15's weight under steadier weeks (Forge's view of Lens's nit, a follow-up).** Lens is right, and
it is nearer than it looks. Weighed with react-dom/server on lib/wake.ts and components/wake.tsx
(26,292 B for today's record, against 26,327 B read as outerHTML in the browser), with records of
k merges a week, evenly spaced, for 30 weeks:

| Record | `[data-wake]` | Strokes drawn (520 + 360 + 200 + 96) | Brotli |
|---|---|---|---|
| Today's (91 merges since 13 Oct) | 26,292 B | 210 | 2,975 B |
| 8 a week | 27,360 B | 208 | 3,008 B |
| 10 a week | 30,994 B | 248 | 3,263 B |
| 12 a week | 35,428 B | 296 | 3,557 B |
| 16 a week, the worst of 8 to 30 | 41,336 B | 364 | 3,738 B |

A stroke is 91.5 B, 31 of them its `data-at`, and the rest of the wake about 7.1 KB. The fold
bounds the weight whatever the pace (each drawing holds about F / d strokes, about 407 in all,
about 44 KB), but under it, evenness is what grows it: the busiest week in a drawing sets how far
back that drawing reaches, and today's record holds 22 merges in its first week. Carried on from
today's stern at 12 a week, the wake is 32,052 B to 15 Jan and 33,133 B by 29 Jan, so W11 fails
about the end of January if the record's pace (12.5 a week) holds and evens out; at 10 a week it
levels at 31,266 B.

Ways out, for whoever takes it: weigh U15 compressed (every case above is under 4 KB in brotli, as
the page is served; a contract change, Quill's); or carry `data-at` once rather than in four
drawings (about 7 KB at 300 strokes; the hook is the oracle's, Probe's); or draw three floors, not
four (Iris's, since the floors set how the drawing fills its room). I'd take the first: the
budget is there for the page's weight, and the wake costs the visitor its compressed bytes.
