# Sprint 97 decisions

## Forge's build

Measured in Playwright's headless shell (the suite's browser, WebGL refused) on a local production
build of `forge/97`, and framed in a real Chrome (agent-browser) at 1440 × 900, 1366 × 625,
1366 × 595, 1024 × 768, 390 × 664 and 360 × 560, light and dark, with /read at 1440 × 900, 390 × 664
and 320 × 568 (`.crew/screenshots/97/`, git-ignored). The live, open and resting states were read
on copies of the build pointed at e2e/fixtures/crew's three feeds.

1. **One count, so the stop rule didn't trip.** `approvals(retros)` in `lib/crew-key.ts` returns
   `{ merged, checks, owner }`, counting `ownersCall` there alone. `Approvals` in
   `components/keel.tsx` and `FootRecord` both call it. `/crew`'s sentence is unchanged (K12):
   95, 81 and 14 on both pages. `crewCount` now takes that result and gives the foot's sentence in
   three parts (the claim, the checks clause and the owner's count), since the middle one folds.
2. **The fold is a container query, screen only.** From 1024, `[data-foot-record]` is an
   inline-size container (`foot`). Its track is `minmax(4.1 × name, 37.5rem)`, a fixed track, so
   containment changes no width. `@media screen { @container foot (width < 45.5em) }` hides
   `.foot-checks` with the stylesheet's visually-hidden clip, so it stays in the accessibility tree.
   Paper has no fold.
   - **Why 45.5em (591.5 px at the 13 px step).** The column is 600 px or more (614 at 1440 × 900)
     wherever the corner leaves it its measure, and narrower only where the corner takes its own
     27.5rem. The whole line is 570.1 px at 95/81/14, and the contract measured 578 at 100 and 587
     at 999/985. So 45.5em holds every count to 999 and folds wherever the corner narrows the
     column under it. It's in em, so a larger default font folds it sooner, as the line widens.
   - **Where it folds:** 1024 × 768 (column 478), 1100 × 768 and 1100 × 900 (554), 1024 × 1000
     (478). It doesn't fold at 1140 × 800 (594) or at any other pinned window.
   - **At 1024 × 768 the shown line is 435.9 px** in the 478 px column ("…Ruslan directs: 14 on his
     own call. All in the Log"). Its ariaSnapshot holds the whole sentence. Printed, it reads whole.
   - **The cost:** between a 570 and a 591.5 px column, about 1116 to 1137 px wide, the clause folds
     though today's line would fit. No pinned window is in that range.
3. **The lead line's parts.** It keeps today's three grid cells from 1024:
   - the head, "Newest, 96: " or "In progress, 31: ";
   - the goal with its full stop;
   - who signed it, with "drawing now" in copper while live.
   - **The full stop sits inside the goal's cell**, so a clipped goal reads "Five of his own d… By
     Forge, …", not "…. By". A goal that ends in . ! or ? keeps its own.
   - **With no goal** the head is the sentence ("In progress, 97.") and the names' cell keeps its
     own column (`.foot-by`, `grid-column: 3`), so the names are never the cell that clips.
   - **Names** are the cells split on ", ", with "—" dropped, each in its own `translate="no"` span.
     With no names: "Merged on …" (down), "Waiting for his call." (open, waiting), and nothing after
     the head when an open sprint has neither.
   - **Read on the fixtures at 1024 × 768:**
     - live: "In progress, 31: The crew's page, /crew, from the Studio's feed. By Forge so far.
       drawing now"
     - open: "…By Forge, Lens and Probe so far; waiting for his call."
     - resting: unchanged.
   - **One line from 1024 at every pinned window**, and the goal is the only cell that clips.
4. **The phone wake's caption is "His AI crew: / a stroke a merge." (Atlas's call),** not the
   contract's "His AI crew's merges, / a stroke each.", which ran into the strip's drawing.
   - **Why no check caught it.** U13 and K4 read the wake's marks and the controls row, not the
     strip.
   - **How I measured it.** The caption was hidden, WebGL refused, and I took the strip's leftmost
     painted pixel in each caption line's band (±4 px) against where the line ends
     (`caption-room.mjs`, scratch).
   - **The contract's words:** "His AI crew's merges," ends at x 138.

     | Window | Strip starts at | Line 1 |
     |---|---|---|
     | 360 × 560 | x 120 | 18 px into the profile's stern, its station-0 line and sheer |
     | 375 × 548 | x 135 | 3 px in |
     | 390 × 664 | x 150 | 12 px clear |
     | 393 × 659 | x 153 | 15 px clear |

     Frames: `.crew/screenshots/97/caption-*.png` (3x, with the model drawn).
   - **Atlas's words:** "His AI crew:" ends at x 81. Line 1 now stands 39, 54, 69 and 72 px clear
     of the strip at 360, 375, 390 and 393. That's more than main's "A crest a week," (17 to 50).
   - **Line 2 is main's own line,** so U13's wake clearance there is main's. It names whose merges
     they are and implies no rate.
   - **One contact stays, inherited from main.** At 360 × 560, "a stroke a merge."'s full stop
     (x 117) meets the left end of the profile's DWL dash at x 116.5. That's 0 px by the line's
     box (`caption-gap.mjs`, scratch); production draws it the same today. At the other three
     windows line 2 is 13 to 14.5 px clear of anything painted.
   - **The cost:** none. `[data-wake]` is 4 B lighter than main's 24,784 B raw.
5. **U15 needs no product change.** `[data-wake]` at 1440 × 900 and 390 × 664: 24,780 B raw,
   4,045 B gzip (Node's default level), 2,849 B brotli, against 8,192 and 49,152. The comments in
   `components/wake.tsx` and `lib/wake.ts` now name the new budget.
6. **/read's notes, all five at every window, with their short names shown.**
   - **Where they stand: after `#contact`, Atlas's call from Iris's follow-up 1.** `<Notes />` is
     the last child of `main > header`, after the bio and the contact row. Call 5 put the notes
     between the bio and `#contact`, but there they pushed the contact row out of a short phone's
     first window. The contact row's bottom:

     | Window | Before `#contact` (e65ddef, Iris's read) | After it (my re-read) | Production |
     |---|---|---|---|
     | 375 × 548 | 567 | 380.2 | 380 |
     | 360 × 560 | 627 | 401.8 | 402 |

     The notes now stand under the row: 390.2 to 567.2 at 375 × 548, and 381.9 to 501.8 at
     1440 × 900. Probe moves K5 to match.
   - **The scoping:** every rule that hides notes by window was unscoped (phone heights, 1024 to
     1279, fit 1). It's now `.title-block .notes …`, the sheet's alone. Otherwise /read would lose
     four notes at 320 × 568, and all five at 1440 × 800, where fit 1 holds. Probe flagged it from
     his bare run too.
   - **I differ from /'s phones here: /read shows the short names at every width.** Call 5 says
     "each note with its short name, as under /'s lead", and a document has no band to protect.
     Probe's K5 reads the item's text at 320, 390 and 1440. On a phone the notes wrap a line more
     beside them (frames `read-390x664-*`, `read-320x568-*`).
   - **The measure:** the block is capped at 37.5rem, the lead's measure on /. At 1440 its short
     names end at x 800, inside the bio's rag, not at the 760 px column's far edge (x 960).
   - **The reads:** each lead is in /read's HTML twice (the HTML and its RSC copy). With the notes
     after the row, axe (wcag2a to wcag22aa and best-practice) is clean at 1440 × 900 and
     390 × 664 in both schemes. Nothing scrolls sideways at 320, 360 or 375.
7. **Ride-alongs: two in, and Iris's row label out:**
   - **The short names on phones:** on /'s sheet below 1024 they're visually hidden (absolute,
     1 px, `clip-path: inset(50%)`), not `display: none`. At 390 × 664 each `[data-notes] li`'s
     ariaSnapshot holds its short name.
   - **KeyPlan's doc comment** now says a row's note links to the study's `#decisions`.
   - **Iris's row label is out again, a follow-up.**
     - **What I built:** `.key-note > span { min-width: 2.54em }`, 33.02 px against "Leads"'
       33.00. It held the contract's condition. At all 11 pinned windows where the rows hold the
       notes, a note's words started at the Leads text's x (1366: x 710, not 705), and
       `[data-plan]` and the contact links didn't move.
     - **Why it came out:** off the pinned windows, the 5 px it took from a note's column wrapped a
       note anew. Scanning 1280 to 1920 wide by 2 px at 520 tall (`rowlabel-sweep.mjs`, scratch),
       the notes' lines went from 21112 to 21122 at 1284 to 1292, and from 21111 to 21112 at
       1310 to 1318.
     - **What that cost:** the sky grows a 16.25 px line there. T16 (trials-chart.spec) then
       measured 1312 × 520 at −17.75 against the sweep's −1.5, and 1312 × 525 at −12.75 against
       3.5. That turns a float into a sink on /trials.
     - **The rule it broke:** Iris's own condition in `.crew/sprint/96/review-iris.md` 1 is "If any
       note wraps anew, leave the change out", so I left it out rather than retake the sweep.
     - **For a later sprint:** match the widths only where no note wraps, or retake the sweep with
       it.
8. **The heights.**
   - **Unchanged:** at every pinned window from 768 up, sky, band and foot equal W11's HEIGHTS,
     W16's floor at 1024 × 768 (241.3) and the wake's switch at 1366 × 595 (223.4) among them.
   - **Below 768 only the foot grows,** as the count line takes another line:
     - 39 to 58.5 at 430 × 746, 412 × 780, 390 × 844, 390 × 664 and 375 × 548;
     - **39 to 58.5 at 393 × 659 too, which the contract's K7 list leaves out;**
     - 58.5 to 78 at 320 × 568;
     - 360 × 560 stays at 58.5.
   - **Every growing foot starts below the first window,** 291 px or more under the fold (390 × 844
     the least).
9. **The suite on my build with Probe's checks.** Both runs used scratch copies, three workers,
   trace off.
   - **The full run:** 4b41305 with probe/97's e2e at d59f1a4, byte-identical. 509 passed and 3
     failed in 41.3 minutes.
     - **T16 to T18** (trials-chart.spec) was the row label above, now reverted.
     - **T29** (headings.spec, /evals' schedule heads) read empty under load. It passes alone
       (3.1 s), as in sprint 96.
     - **T11's drag** (trials-drag.spec) passes in the rerun below.
   - **The rerun on 76bd648:** trials-chart, trials-drag, trials, headings, home-notes,
     particulars, window, phone-window and sheet-foot. 64 passed, and T29 failed again under three
     workers and passed alone.
