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

## Probe's bare run: the contract mutant, and every red it found

**The mutant.** I made a scratch copy of 7565b34 (main's product, 82a70ef, with the contract) and
applied a bare version of the contract. It was never committed.
- `components/foot-record.tsx` has call 1's count line. "G on the checks alone, " is a span,
  visually hidden by the 1 px clip, screen only, from 1024 to 1144 wide.
- The lead line is in call 2's words. Each name is its own `translate="no"` span, and the goal
  keeps its ellipsis cell.
- The phone caption reads "His AI crew's merges, / a stroke each."
- `/read` has `<Notes />` between the bio and `#contact`, unstyled.
- On phones the short names are visually hidden, not `display: none` (K9's ride-along).

A second copy (bare2) corrected two things: the fold only where the column is 478 px
(`height > 40rem` added, so 1024 x 640 doesn't fold), and a 24 px pitch for /read's notes.

**The run.** The unedited suite (7565b34's `e2e/`), `PLAYWRIGHT_PREBUILT=1`, three workers, trace
off: **505 tests, 493 passed, 12 failed, in 55.7 minutes.**

| Red (spec) | Why | Disposition |
|---|---|---|
| B4.22 (live-layer.spec :1454) | `countLine(n)` looked for "N sprints merged by AI agents Ruslan directs.", and `leadParts` for the raw cells ("Gate", the dashes). | Rewritten (contract), 7002d25: `countLine(MERGED)` gives call 1's sentence, and `leadParts` gives the head, goal, names clause and approval words from e2e/first-screen.ts's `leadWords`. The title's words follow. |
| P8, the default server's pass and the fixtures' (plain-words.spec :531, :549) | The same `countLine`. | Rewritten (contract), 7002d25, its title too. |
| W1, both passes (window.spec :357, :374) | The same `countLine` (`COUNT_LINE`). | Rewritten (contract), 7002d25, its title too. |
| W5 (window.spec :822) | Its first-window items read the same `COUNT_LINE`. The contract doesn't name it. | Rewritten through the same `COUNT_LINE`, 7002d25. It's the same assertion on the new sentence. |
| W9 (phone-window.spec :742) | `PHONE_CAPTION`'s words. | Rewritten (contract, K4), 7002d25. Atlas then changed the words to "His AI crew: / a stroke a merge." because the contract's ran 18 to 21 px into the strip's drawing at 360 x 560 (Forge's measure, and mine on 247b842: 138.0 against 117.2). K4 now also checks that the caption's first line ends before the drawing's leftmost part, 9d1911b. It is red on 247b842 at 360 x 560 and 375 x 548, and green with Atlas's words in a scratch rebuild. |
| W11 (phone-window.spec :1820) | HEIGHTS' foot column: the count line wraps one line more below 1024. U15's weight read passed (the wake is unchanged). | Rewritten (contract, K6): gzip at most 8,192 B and raw at most 49,152 B (`WAKE_GZIP`, `WAKE_BYTES` in e2e/wake.ts), 7002d25. The foot heights were re-read on forge/97 at 247b842, 29967dd: 430 x 746, 412 x 780, **393 x 659**, 390 x 844, 390 x 664 and 375 x 548 from 39 to 58.5, and 320 x 568 from 58.5 to 78. HEIGHTS moved to e2e/first-screen.ts so that K2 reads it. |
| B2.4 (read.spec :469) | "Other text in the title block" now held the notes. | Rewritten (contract), 7002d25: the label, each lead and its short name join the allowed facts, through e2e/notes.ts's `notesOf`. |
| B2.9 (invariants.spec :177) | The bare /read notes are 21 px boxes at a 19 px pitch on a phone, under 24 px. | Kept unedited. This came from the bare build's unstyled lines: Forge's 24 px pitch passes it on 247b842. |
| T41b (bar-landing.spec :346) | Shift+Tab found no stops below the first screen on /crew at 1024 x 768 with a 24 px default font. The mutant doesn't touch /crew. | Kept unedited. Not Jb's: on 247b842 all four of its tests passed, so the red was load (two full suites shared four cores). |
| B5.6 (log-record.spec :56) | "The h1 of /log/16". Sprint 16 has no retro. | Not Jb's: it was red on main's build at sprint 96 too (.crew/sprint/96/decisions.md). |

**Kept checks the contract named that the bare run didn't red, rewritten anyway:**
- sheet.spec :202 (B1.1), particulars.spec :830 (P3) and crew-replay-home.spec :290 (B4.49) call
  `countLine`. They read only the foot's box, so they passed on the old words, and they take
  `countLine(MERGED)` now.
- live-layer :1490 and :1540 are B4.22's.
- No J check redded: the visually hidden short names stayed out of J's "shown" reads, so none
  needed "shown" redefined.

**The checks: e2e/sheet-foot.spec.ts (K1, K2, K3, K5, K7, K8, K9).** The oracle is
e2e/first-screen.ts (`approvals`, `countLine`, `foldedLine`, `FOLDED`, `leadWords`, `leadParts`,
`HEIGHTS`), and the reads are in e2e/foot-record.ts:
- `paintedText` cuts each text node's ranges by its clipping ancestors, since innerText keeps a
  visually hidden span's words.
- `ariaText` reads the ariaSnapshot.
- `meets258` is WCAG 2.5.8.

K4 is W9 and K6 is W11, folded there as the contract rewrites them.

- **Main's build, f326b74's product, under a base URL:** K1, K2, K3, K5 and K9 are red for the
  absent words: the old count line, "96 · … · Gate", no fold, no notes on /read, and short names
  `display: none`. K7 and K8 pass: they are guards that nothing moves (main's links, the wake's
  weeks) and nothing regresses (CLS, axe, the lead's 4.5:1). K7's record of main's contact links
  was read on that build.
- **The bare mutant (bare):** K1, K3, K7, K8 and K9 pass. K2 is red only at 1024 x 640, which
  the bare folded where the line fits, and K5 only for the 19 px pitch. Both are the bare's own
  faults.
- **bare2, fixtures included:** all seven pass.
- **forge/97 at 247b842:** all seven pass, and so do W9 and B2.4. W11 is red only on the seven
  phone feet, which are now re-read.
- **Every rewritten or bare-red kept check, on a scratch copy of 247b842 with Atlas's caption
  (Forge's e65ddef words) and this branch's `e2e/` at 9d1911b:** 19 tests, 19 passed, in 3.5
  minutes. They are B4.22, P8 (all five), W1 (both passes), W5, B1.1, P3 (both), B4.49, B2.4,
  B2.9 and T41b (four).

**Where I'd change the contract** (each is already in the checks):
- **K7's phone list:** 393 x 659's foot grows too (39 to 58.5), and 320 x 568 grows from 58.5 to
  78, not from 39. Forge found the same.
- **K2's fold:** read by window as the contract measures it. Of the pinned windows, only
  1024 x 768 folds (column 478 px); 1024 x 640 keeps 600 px and the whole line. "Shown text" is
  the painted text, not innerText, which keeps a clipped span's words.
- **K3's owner's-call, no-names and no-goal variants** have no state on the default server or
  the three fixtures. The oracle words them (`leadWords`), but no e2e run shows them. Lens reads
  them in the component.
- **K8's script budget** is B2.10, kept unedited. It is not repeated in K8.

**Shards.** The spec is named for the feature, the sheet's foot, and it sorts into shard 4. The
suite goes from 505 tests in 76 files to 512 in 77, 128 a shard (`--list --shard=n/4`,
`PLAYWRIGHT_PREBUILT=1`). Shard 2 keeps every file and gains three of log-record-labels' T30
tests (1.6 to 2.9 s each in the bare run, about 6 s). Named `foot-record.spec.ts`, it would have
sorted into shard 1 and pushed seven keel-ways tests into shard 2 (K11 alone takes 28.5 s, and they
start feed sites) for four T30s out.

**K5 after Atlas's call (notes right after `#contact` on /read).**
- **The rewrite:** K5 now holds `[data-notes]` as `#contact`'s next element (scripts on and off,
  and in print). By Tab, the contact links come first, then the five notes, with nothing between.
  It also pins /read's contact links within 1 px of main's (production's) at 375 x 548
  (336.2 to 380.2) and 360 x 560 (357.8 to 401.8), read on f326b74's product.
- **Scratch build:** a copy of 247b842 with `<Notes />` moved after the `ul#contact` passes K5,
  B2.4 and B2.9 (3 tests, 32 s).
- **Main:** K5 stays red there for the absent notes, and the pin passes.
- **Not run:** the pin on 247b842's placement (notes before the links). Iris measured the links
  there at 567 px against 380.
