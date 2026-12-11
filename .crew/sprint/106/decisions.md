# Sprint 106's decisions (Fa)

1. **Resumed 2026-12-11 (Atlas).** The 2026-12-07 run opened #187 with the contract and stopped
   before the build. CI's one red on that notes-only head was B4.30's layout-shift reading on `/crew`
   (three shifts of 0.0006 at 1440, `crew-live.spec.ts:1071`). Main passed the same check, so it is
   flaky and unrelated to Fa; the build's push re-runs it. Per `.crew/STATE.md`, the resumed sprint
   starts its build, checks and notes in parallel from the contract.

2. **The sentence's hooks (Atlas, the interface Probe and Forge share).** Each place that prints the
   dated sentence wraps it in one element carrying:
   - `data-since=""`,
   - `data-base="<YYYY-MM-DD>"`, the base Monday (the contract's "The base"),
   - `data-count="<n>"` and `data-total="<n>"`, the count and the caption's aboard.

   It appears in the key's caption (the second sentence, from 1024) and as the crew line's second line
   (below 1024, and on `/read`). The text is exactly the contract's words. The page computes the rule in
   `lib/ship-key.ts` (Forge), and the oracle in `e2e/ship.ts` computes it independently (Probe), word
   for word from the contract's "The rule". Neither imports the other.

3. **The sentence's total is the hull's 22 seats, always (Atlas, on Iris's early read).** The
   contract said "22, or 21 while the pencil holds a seat". Production is live with a pencil most of
   the day, and the phone has no key to explain "the 21", so it would read "20 of the 21" over a
   22-seat hull and "all 21" as an error. The total is the seat count (22). The count is unchanged
   (pencil plank not counted), so live reads "… of the 22" and "all 22" prints only when every seat
   is inked and new. The page (`lib/ship-key.ts`) and the oracle (`e2e/ship.ts`, F6's fixtures)
   change together. This supersedes the contract's "The total".

4. **Iris's early read of 5af417e: `changes`, 8.5 at 390 × 664 (production 8.0), 8.0 at 320 × 568
   (7.5), 1440 × 900 and dark the same as production.** She accepts Forge's two departures (production's
   sky with 12 px of air over the stations, and the note thresholds measured again so 320 × 568 shows
   none). What she wants changed, all of it built in the fix round:
   - The date ("30 Nov") and the count ("20 of the 22", "all 22") each in a `white-space: nowrap`
     span. Fit 2 split "Since 30 | Nov" from 1280 to 1600 at 625 tall, which includes F5's
     1366 × 625. Holding "Since 30 Nov" as one piece instead took the caption to 4 lines.
   - /trials' fit 3 and 4 words: "The drawing runs the window's full width between his bio and his
     contact links." and "The drawing stands a few pixels closer to the words above it, so his
     contact links keep their room."
   - She also noted that most phones cut the motion row at the fold. She reads that as a scroll cue,
     so it is left as it is.

5. **The build's numbers where they leave Iris's call 1 (Forge).** All measured on a production build
   in Playwright's headless shell (156.0.8078.4, the suite's and CI's), WebGL refused unless noted.
   - **Her horizontal numbers stand as written.** `--narrow-w` is (width − 48) × 1.25, with its left
     margin 20 − `--narrow-w` × 0.051282 unclamped, so from 351 px wide the box starts past the
     window's left edge and the band clips it (station 0 at x 20, station 10 at width − 28). The
     strip's DWL lettering is hidden below 768 and the line stays. `--narrow-lift` was 0 by her call,
     so its machinery is gone (`--narrow-cap`, `-over`, `-step`, `-need`, `-wrap`, `-drop`,
     `-band`); the row's own slot rules (`--narrow-slot`, `--narrow-read`) stay.
   - **The vertical spacing is the build's, since call 1 names none.**
     - The band's box starts 12 px under the lead or the notes (`--narrow-air`), so the stations'
       tops stand 14 px under them.
     - Under 331 px wide it starts 6 px under, as her f-320 frame drew it. That is fit 4's query,
       which /trials quotes. Until Fa it dropped the strip under Read as page's row, which no longer
       stands over it.
     - The crew line stands 6 px under the band, and the dated line on the next 18 px line in ink,
       as her frame and the desktop's second sentence set it.
     - The contact row keeps its 8 px and hairline.
     - Production's sky is unchanged: her canvas drew it about 10 px shorter (the role's rule at
       118 against production's 128 at 390), which is why her links ended at 622.
   - **Measured** (band box, caption, links' foot, with W8's 8 px margin to spare):

     | Window | Band | Links end | Spare |
     |---|---|---|---|
     | 390 × 664 | 419.3 to 545.9 | 640.9 | 15.1 |
     | 320 × 568 | 306 to 410.5 | 549.5 | 10.5 |
     | 393 × 659 | 419.3 to 546.9 | 641.9 | 9.1 |

     Read as page's row starts at 653.9 at 390 × 664, under the title block's ink rule, so most of
     it is below the fold, as call 1 says.
   - **The phone notes' thresholds were measured again, and never lowered** (Ja's fit, the
     contract's "Other windows follow Ja's fit"). With the ship between the notes and the links, Ja's
     old thresholds put the links up to 14 px inside W8's margin at 360 to 411 wide. From 412 the gap
     grew to 105 px at 767, since the ship now scales with the window: at 767 × 640 the old rule
     showed five notes and the links ended 80.5 px below the fold. Every width from 320 to
     767 was swept for the links' foot with no note, the flagship's and all five. Each band's
     threshold is the most it needs, rounded up to 4 px and kept no lower than before, so Fa only
     ever takes a note away:

     | Width | Five from | Flagship alone from |
     |---|---|---|
     | under 360 | never (as before) | 624 (before: always) |
     | 360 to 383 | 672 (660) | 576 (564) |
     | 384 to 511 | 656 (640 to 411, 624 from 412) | 564 (as before) |
     | 512 to 639 | 688 (624) | 592 (564) |
     | 640 to 767 | 732 (624) | 636 (564) |

     Every pinned phone keeps its count but 320 × 568, which now shows none, as F3 asks; 360 × 640
     keeps the flagship's alone. From 768 to 1023 the thresholds stand. The crew line's second line
     moves the drawing 18 px lower there, and the worst foot of its planks and lettering (W9's read)
     is 733.8 against 736 for five and 637.8 against 640 for one, from 768 to 895. From 896 to 1023
     it is 748.8 against 776 and 652.8 against 680.
   - **The move needs subgrid (Chrome 117), and Next's targets reach Chrome 111,** so it sits under
     `@supports (grid-template-rows: subgrid)`. Without it the title block lays out as before Fa and
     the ship follows the contact links, with Read as page's row under it: in order, never
     overlapping (read at 390 × 664 by undoing the block's rules in the shell).
   - **Where the records date no row** (no dated merge at all), the key's caption keeps its pre-Fa
     sentence and the crew line has no second line, as `e2e/ship.ts`'s oracle reads it.
   - **/trials' fits 3 and 4** say what their queries now do, in Iris's words (decision 4): "The
     drawing runs the window's full width between his bio and his contact links." and "The drawing
     stands a few pixels closer to the words above it, so his contact links keep their room."
     `lib/trials-sweep.json` is measured again on this build (749fa2a, after decision 6: 13,106
     windows, 748 sink against main's 749, none scrolls sideways; b40ac29's first sweep had 1,097).
   - **The total is the hull's 22 seats** (decision 3): `PLANKS.length`, pencil or not.
   - **The date and the count each hold together** (decision 4), in `whitespace-nowrap` spans
     inside the `[data-since]` element, which keeps the hooks; the words between them wrap.

6. **The ship stands above the links only where the links still fit (Forge, on Lens's finding on
   618e79f).** Lens decoded b40ac29's sweep: in the phone columns (320 to 752 wide) the windows whose
   links fell below the fold went from main's 1 to 349. Examples: 640 × 460 went from +159.5 to
   −76.6, and at 752 wide every height up to 570 was below the fold. The band above the links grows
   with the width (about 18 + 99.14 s px, s = (width − 48) × 1.25 / 390), so a short window, and a
   landscape phone above all, lost its links. Atlas's call: the move only where they fit.
   - **The query**, nested in the `@supports` block, beside it:
     `(width < 22.5rem) and (height >= 35.5rem), (22.5rem <= width < 24rem) and (height >= 32.5rem),
     (24rem <= width < 32rem) and (height >= 33rem), (32rem <= width < 40rem) and (height >= 35rem),
     (40rem <= width < 48rem) and (height >= 37.5rem)`. In px that is 568, 520, 528, 560 and 600
     tall in the phone notes' five width bands (decision 5).
   - **The numbers** come from decision 5's sweep of every width from 320 to 767 in the suite's
     shell, read with no note. Each band takes the most the links' foot plus W8's 8 px needs there,
     rounded up to 4 px: 567.9 under 360 (at 334), 519.9 to 383, 525.5 to 511, 556.9 to 639 and
     598.5 to 767. One height a band follows the band's growth with width closely enough; no
     aspect-ratio was needed. Every phone notes threshold (decision 5) stands above these, so a
     note never shows where the move doesn't hold.
   - **Below them** the page keeps the order before Fa, the no-subgrid fallback's: the links, the
     ship 12 px under the title block's ink rule, then Read as page's row. 667 × 375 and 740 × 360
     end their links at 331.3 and 331.8, where Lens estimated about 170 px past the fold.
   - **No pinned window loses the move.** All six phones F1 names keep it, along with W8's 393 × 659,
     412 × 780 and 430 × 746, with the boxes of decision 5 unchanged. 320 × 568 meets 35.5rem
     exactly, and the condition is inclusive. 320 × 567 falls back, its links ending at 439.
   - **Below the fold, by `lib/trials-sweep.json`:**

     | Columns | main (05a8899) | 618e79f (b40ac29's sweep) | now (749fa2a) |
     |---|---|---|---|
     | Phone, 320 to 752 wide | 1 (320 × 460, −0.6) | 349 | 0 |
     | Tablet, 768 to 1008 wide | 0 | 0 | 0 |
     | Off the grid | 2 (1088 × 524, 1900 × 521) | 2 | 2 |
     | Whole sweep | 749 | 1,097 | 748 |

     320 × 460 is now +34.4 (no flagship note under 624 tall), 640 × 460 +141.5 and 752 × 460
     +140.8: main's less the dated line's 18 px.
   - **568 × 320, and the dated line in the un-moved order (Atlas's call on Probe's F2, e0fa488).**
     Un-moved, the dated line costs the links 18 px: at 568 × 320 they ended at 330.8, against
     main's 312.8 and a 320 fold. Atlas's call was that the contact links win. Tightening the
     caption couldn't win 10.8 px honestly: the 6 px over the crew line and the 8 px over the links
     together end them 0.2 px inside the fold. Nor can the two lines share one: they need about
     630 px of a 536 px row. So the line goes, only where it must.
     - **Where:** where the un-moved links' foot with the line would come within W8's 8 px of the
       fold, read by forcing the un-moved order at every width from 320 to 767 in the suite's
       shell, with no note.
       - Its foot peaks at 439.0 under 360 wide, 376.4 to 383, 353.8 to 511 and 332.0 to 767.
       - So the query is `(width < 22.5rem) and (height < 28rem), (22.5rem <= width < 24rem) and
         (height < 24.25rem), (24rem <= width < 32rem) and (height < 22.75rem), (32rem <= width <
         48rem) and (height < 21.5rem)`: 448, 388, 364 and 344 px, the last rounded up from 340
         for 4 px of slack.
       - Every one is under the move's heights, so a moved window always keeps the line; the key
         that says it from 1024 isn't shown below 1024 either.
     - **Effect:** at 568 × 320 the links end at main's place again (313.1 without the line, read
       in the same sweep).
     - **The sweep:** the grid starts at 460 tall and every pinned and named window is taller than
       448, so `lib/trials-sweep.json` doesn't change.
     - **Scoped to /'s title block** (Lens's fix round 2 on 238b845): the rule first read
       `main > header [data-since]`, which also matched /read's header, where the line costs the
       links nothing (they come before it). It and the move's placements are now
       `main > .title-block …`; no other phone rule reaches /read, whose drawing is not a child of
       main.
