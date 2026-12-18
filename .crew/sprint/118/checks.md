# Sprint 118: the checks, and what they retire or narrow (Probe, for Lens)

The contract's checks 1 to 6 are **S1 to S6** in `e2e/home-plank.spec.ts` (prefix S, unused before:
A, O, Q, S, U, X and Z were free; S for "signed"). The oracle is `e2e/face.ts`: the face's words from
the retros and merge records (`e2e/retros.ts`, the revision cells' rule) at rest, and from the
fixture server's answer live (`e2e/live-layer.ts`'s state, `e2e/pen.ts`'s roles and names form),
by interface.md's hooks and its word rules 1 to 10. It imports nothing from the page.

The suite's count holds at 588 (147 × 4): `home-pen.spec.ts`'s 8 tests (L1, L2 × 4, L3, L4, L5)
become `home-plank.spec.ts`'s 8 (S1, S2, S3, S4 × 3, S5, S6). The rename is its own commit
(`3cd4c0f`), and `home-plank` sorts where `home-pen` did (before `home-tally`), so no test changes
shard. The rewrite is under 30% similar, so git and the gate read the old file as deleted: its
per-file `expect(` count doesn't apply.

## New

| ID | What it holds | Where |
|---|---|---|
| S1 | Signed at rest from 1024: the newest plank's face, both forms' words equal to the records', Laid only with a merge.json, the signed clause from 1366, the boxed hull number | default server, 1440 × 900, 1366 × 625, 1024 × 768; Off, Full at rest, scripts off |
| S2 | Signed while live: the pencil plank's face on the live and open answers and five live answers shaped for the rule (caps, wide line, blank goal, nobody at work), and the rest face on resting; no `[data-pen]` or leader | the three desk windows in Off, 1440 with scripts off |
| S3 | Two forms, one held box: flat before the settle and in Off, without WebGL or script; full from settled or still; the face's box fixed through load; CLS 0; the switch keyed on `[data-model]`'s data-state alone | 1440 × 900, default server |
| S4 × 3 | Clear of the drawing: every seat's holder as the newest (records up to it, resting) and in pencil (live, the longest goal on record, the role line at a cap), the shown form's ink 4 px off the hull's paint and every number's painted glyphs | the three desk windows, Off and Full at rest |
| S5 | The phone strip in the crew line's place: number 24 px in a 1 px box, two 13/17 lines by the oracle, copper only on Drawing now, no Tab stop, the since line one line, every contact link in the window | 11 pinned windows below 1024; default, live, open, production, blank goal |
| S6 | Costs: axe, overflow, 13 px and 4.5:1 for every shown face and strip character in both schemes; boxes above the band and the contact links where the default server has them, live and open; LCP text in main > header | 1440 × 900 and 390 × 664 |

## Retired with the label (behaviour gone)

Ga's label (`[data-pen]`) and its leader are gone from `/` (contract check 2), and the crew line is
gone from `/` (interface.md: "the crew line element is gone from `/`").

- **L1, the label's words** → S2 reads the same rule's words on the face (the role form under the
  same caps; the fallback names form is gone, since past its cap the line now drops).
- **L2 × 4, the label's fit and the leader's rules at 22 seats** → S4 × 3: the face's clearance at
  every seat, as newest and as pencil. The leader's start, elbow, slide steps, foot, crossings and
  the rider retire with the leader.
- **L3, links and boxes above the band, live against down** → S5 (every contact link inside the
  phone windows at rest and live) and S6 (boxes above the band and the contact links equal to the
  down server's, live and open). V5 and W1 keep the links in every state as before.
- **L4, the phone crew line at work and its copper dot** → S5: the strip's live words with Drawing
  now in copper; the dot retires with the line.
- **L5, the sweeps** → S6.

## Narrowed or retargeted (assertions kept unless named)

- **V1** (`pen-live.spec.ts`): the swap's words are the face's (from 1024) and the strip's (below),
  by `faceFor`. Retired with the leader: the graphite leader's start on the rider's dot, its foot,
  and its upright-or-slid rule, on both seats. Kept: one request a tick, the words at the answer's
  clock, no live marks after open, and now nothing copper on the face in open.
- **V2**: the ends compare the face's state, number and both forms' words and the strip's lines to
  the resting site's, where they compared the crew line's markup; "A's label through every failed
  tick" reads the live face (`data-plank-face="live"`).
- **V3**: the label's box on the band's rule becomes the face's shown form inside `[data-plan]`;
  "the label within 2 s of the mount" is the live face's; the idle site's "no label" becomes the
  pencil's face naming nobody (word rule 3). The served clock is `data-pen-as` on the face
  (Atlas's confirmation; `e2e/pen-live.ts`'s `servedAsOf` and `domAsOf` read it there).
- **V5**: "the label one box, clipped by nothing, clear of the numbers and the canvas" becomes the
  live face's ink clear of every number's glyphs and the canvas's paint by 4 px (S4's reads). V4 is
  unedited.
- **D4 and D's Full read** (`home-tally.spec.ts`): ticks clear of "the pen's words or their leader's
  ink" become clear of the face's shown box; the leader's clauses (ticks under its ink, the pencil
  chip 4 px off it) retire with the leader. `expect(` count unchanged (4).
- **B4.17** (`live-layer.spec.ts`, `e2e/live-layer.ts`'s `copperOnHome`): the allowed copper parts
  gain `[data-face-copper]` ("Drawing now" on the face and the strip), live only. This widens what
  may be copper by exactly the contract's one word.
- **B4.23**: the scripts-off hook list swaps `[data-pen]: 1` live for `[data-plank-face="live"]: 1`
  and `[data-pen]`, `[data-pen-leader]`: 0, and adds the rest face and the strip on resting.
- **F4** (`phone-ship.spec.ts`): on `/` the since line is read under the strip, not the crew line
  (S5 reads the strip's own words); its words are "Since <date> his AI crew replaced <n> of 22.".
  `/read` keeps its crew line and takes the same since words (question 3). F6's 390 read is under
  the strip.
- **`e2e/ship.ts`'s since oracle**: `phone` reads "his AI crew replaced" (question 4); `desk` is
  unchanged.
- **N7** (`since-visit.spec.ts`): at 390 × 664 and 320 × 568 the returning sentence is
  `phoneWordsFor` ("Since your last visit his AI crew replaced 21 of 22."); from 1024 the key's
  `wordsFor`, unchanged.
- **N6**: at 320 × 568 the none-since sentence's words are no longer pinned, since word rule 6 left
  them open; it still must show, start "Since your last visit" and take one line. The 1440 reads of
  `wordsFor(0)` are unchanged.

## Round 2, on the integrated build bceb33b (probe/118-r2)

Check bugs fixed in `e2e/` (each against the contract and interface.md, no assertion loosened):

- **B4.15** (`live-layer.spec.ts`): read every n lettered in `[data-plan]` as the hull's number for
  the pencil plank; the face letters n there too (settled question 1). `readPlan` marks the face's
  lettering (`face`), and B4.15 reads the hull's alone.
- **B4.20**: `withoutScripts`' hook list gained the rest face and the strip for B4.23; B4.20 read the
  whole list as the layer's. It now wants the layer's hooks at 0 and those two at 1 (down shows the
  rest face, check 1).
- **B4.3** (`crew.spec.ts`, `e2e/crew.ts`'s `copperPaint`): its allowed copper gains
  `[data-face-copper]`, as B4.17's did.
- **V3** (`pen-live.spec.ts`): the idle site's face now carries a served clock (word rule 3), so a
  fresh one waits a tick; the page's clock runs 5 minutes past it so the failed load ask still goes.
- **N6, N7** (`since-visit.ts`'s `phoneWordsFor`): word rule 11 with Iris's comma, "Since you left,
  his AI crew replaced …"; N6 now pins the none-since form rule 11 names. F4's first-visit words are
  unchanged (Atlas).
- **S5**: reads the strip's copper and graphite as painted (`--accent`, `--muted`; Drawn and Checked
  among the labels at rest), Iris's review.
- **W9's E2 clause, W11's markup count, F2, F7, E1, B2.7**: the crew line's reads on `/` move to the
  strip (plan, Ha's touches); `/read` keeps its crew line. E1 draws the newest plank's face from the
  records, so its guard (today's records draw what / serves) holds.
- **G7 (E23)**: re-recorded, as the contract says: 30,164 B gzip on the early site, Ha's +1,436 B.
- **S4 × 3** moved to `e2e/lines-clear.spec.ts` (it sorts into CI's second shard, which ran in
  20.8 min; the first hit its 30-minute cap on bceb33b), every seat and window kept, the count 588.
  The full form is read settled in Calm, whose band is Full's rest pixel for pixel (0 px over 8
  levels, the face's box the same, at seats 3.1, 5.0 and 0.0 and all three windows), without the
  loft and the replay to wait out.
- **The hex-colour invariant** (`invariants.spec.ts`): skips `url(#...)` fragment references; Ha's
  `url(#face-hatch)` read as the colour `#face`.
- **B1.4** (`plan.spec.ts`, `e2e/plan.ts`'s `readPlan`): a number with an opaque ground of its own
  (Ha's boxed number on its `--background` chip) is read against its chip, not the plank it covers.

## Round 3, on the sprint head 644e230 (probe/118-r3): the phone's priced move, re-recorded

Atlas's ruling 5: the plan priced the strip's move, so these pins are re-read with that reason once
Forge's tightening settled it at +9 px below 768 and +16 px from 768 to 1023. Each is this check's
own read on 644e230 (they matched Forge's figures to the hundredth); every assertion and slack is
as it was.

- **W11** (`phone-window.spec.ts`, `FA_HEIGHTS`): the skies, e.g. 390 × 664 601.9 → 610.9, 320 × 568
  510.5 → 519.5, 768 × 1024 437.3 → 453.3, 792 × 575 308.9 → 324.9; the bands unchanged.
- **K7** (`sheet-foot.spec.ts`): `FA_LINKS` +9 px below 768 (390 × 664 605.94 / 649.94, 320 × 568
  514.47 / 558.47); from 768 to 1023 the drop is 58 px (`HA_DROP` 16 on Ea's 24 and Fa's 18).
- **G4** (`plates.spec.ts`): 390 × 844's header links 596.94 → 605.94.
- **T3** (`trials.spec.ts`): the phones' direct measures 31.9 → 22.9 at 320 × 568 and 36.5 → 27.5
  at 390 × 664. T4's sweep (`lib/trials-sweep.json`) is Forge's re-run.
- **W8 and F2's 8 px margin is unchanged** (ruling 5): the links' foot is 649.94 at 390 × 664 (limit
  656) and 558.47 at 320 × 568 (limit 560).

## Round 4, on 06e3c17 (probe/118-r4)

- **B4.16** (`live-layer.spec.ts`): its region for the agent's own line moves from Ga's label,
  `[data-pen]` (gone since Ha), to the face's `[data-face-line]` in each form (word rule 4). A role
  line may appear there and nowhere else on the live site's /, and the now line, health line and
  moments appear nowhere, there included. The live strip carries no role line (word rule 5), so it
  is not part of the region. Red on 06e3c17 in CI ("Briefing Probe" outside `[data-pen]`), green
  after; a mutant appending the role line to `main > header` reds it again ("Briefing Probe"
  outside the face's `[data-face-line]`).
- No other check still treats `[data-pen]` as the line's home: `e2e/face.ts`'s count, B4.20's and
  B4.23's hook lists and S1/S2 all read it as gone (0).

## Reds named before the build

Rebuilt from probe/118's commits, since no contract mutant's run record survived the session that
wrote them (Lens's nit on b377e7b):

- **Written red on main (b87ca9e):** S1 to S6 (new), and the label's checks retargeted to the face:
  V1, V2, V3 and V5 (V4 unedited), D4, B4.17 and B4.23.
- **Written red on main (b87ca9e, 0a27508):** F4, N6 and N7, for the phone's since words.
- **Not named before the build:** the integrated build turned up more reds, listed in rounds 2 to
  4 above. They are B4.3, B4.15, B4.16, B4.20, B4.24, B2.9 and its hex rule, B1.4, B1.8, B2.7, B3.1,
  M3, E1, F2, F7, G4, G7, K7, W8, W9, W11, and /trials' T3, T4, T11 and T16. Round 1's touch list
  stands in for the rest of the named list.

## Round 5, on b377e7b (probe/118-r5)

- **B3.14** (`model-fallback.spec.ts`): Lens on b377e7b. After a settled Full load at 1440 × 900,
  the face must show its flat form alone in two cases: forced colours switched on mid-visit, and
  print. It sits over the 2D sheet in both. Red on b377e7b, where the full form showed in both
  cases. The count is unchanged at 588.

## Round 6, on df93e44 (probe/118-r6): L3 and L5 restored, not narrowed (Lens on df93e44)

- **L3's equality with the down server** is back. Each test reads the default server's boxes first
  at every window, and every other state must match them to 0.5 px: every contact link, every shown
  box above the band (bar, h1, role, lead, notes, key plan, motion control) and `[data-plan]`'s own
  box.
  - **S2** does this at the three desk windows, on all its answers: live, open, resting and the
    production-shaped and shaped live answers.
  - **S5** does it at the eleven pinned phones plus 792 × 575, on live, open, production-shaped and
    blank-goal.
  - Together they cover L3's ten windows. The reads are `firstWindow` and `moved` in
    `home-plank.spec.ts`.
- **L3's CLS over load plus 2 s with WebGL refused** is back, read on the same pages in S2 and S5,
  every state including down. The 2 s counts from navigation, so no wait is added beyond what the
  reads already take.
- **L5's sweep on the production-shaped live fixture** is back: S6's states gain `face-production`,
  covering axe, overflow, 13 px, 4.5:1 and the boxes at 1440 × 900 and 390 × 664, light and dark.
- **Count and run time:** the count stays 588. S5 took 2.2 min locally against 1.3 min before;
  S2 2.0 min, S6 41 s.
- **Each restored assertion bites:** throwaway mutants, since reverted, each failed.
  - `[data-plan]` moved 1 px on the fixture sites: S2 failed, with "plan: [16,518.1,…] against
    [16,517.1,…]".
  - The contact links moved 1 px: S5 failed, with "link #case-studies: [17,…] against [16,…]".
  - Body padding added 300 ms after load: S2's CLS failed (0.038 to 0.053).
  - The face's and strip's text made pale on the production fixture: S6's axe and contrast failed
    on face-production.
  - On df93e44 itself, S2, S5 and S6 pass (3 passed, 4.9 min).

## Round 7, on 5708eb6 (probe/118-r7): decision 13's checks

Lens on a558633 found three Importants and a nit; decision 13 is this round's interface. The checks
were written first, against 5708eb6, while Forge built forge/118-r6.

### The live words from 1024 (Important 1)

- **S2** (`home-plank.spec.ts`), at 1440 × 900 in Off on all eight answers, reads `stripSpeaks`
  (`e2e/face.ts`).
  - On the live and open answers the strip must not be display: none, must have no aria-hidden
    ancestor, and must not show to the eye.
  - Its text opens "Sprint <n>. " and carries every word of the face's shown form. The goal, the
    names, the face's own "HH:MM UTC" and `[data-face-line]`'s shown text each appear exactly once,
    and "his AI crew" once.
  - Every word of that text must also be in the strip's `ariaSnapshot()`.
  - On the resting answer the strip stays display: none.
- **V1 and V5** (`pen-live.spec.ts`) read the same rule through `wordsTrue` from 1024, after each
  of the poll's rewrites (pen-live.ts's live strip).
- **`stripRead`'s `shown`** now means shown to the eye: more than 1 px and no inset(50%) clip.
  Decision 13's 1 px clip has client rects, so S5's and W9's "the strip from 1024 does not show"
  would otherwise read the visually hidden strip as shown. This is no loosening: `display: none`
  and the clip are both not shown to a visitor.
- **B4.16** (`live-layer.spec.ts`) is retargeted. Decision 9's "a role line anywhere else, the strip
  included, still fails" is superseded by decision 13, which puts `[data-face-line]`'s words in the
  live strip. The strip may now carry those words. It may not carry another role line, the now
  line, the health line or a moment; those reads are new expects.

### The strip's number (nit)

- **S5** (11 phones and 792 × 575, five states), **V1** at 390 and **V5** at 390 (the poll's live
  strip), and **V2**'s rest strip (`restHtml`, held to the resting site's) each want the strip's
  number spoken as "Sprint <n>. ".
  - "Sprint " must be the nodes before `[data-strip-n]`, and ". " the nodes after it up to the
    first line.
  - Both must be visually hidden.
  - `[data-strip-n]`'s own text stays S5's `n.text`, unchanged.

### The fit (Important 2)

- **`faceRead`'s `seen` no longer counts glyphs a clipping ancestor cuts.** Lens found it counted
  the characters `[data-plan]`'s overflow: clip cut off.
  - Each character is marked cut by an ancestor inside the face (a line's own ellipsis) or by
    `[data-plan]` and above.
  - "Cut" means not wholly inside the clip across, or its middle half outside it down. A Range rect
    is the font's box: the full form's number, at line-height 1, overhangs `[data-plan]`'s top by
    1.1 px at 1024 with its digits wholly painted, and read strictly it turned S1 red on both
    heads.
  - Only the goal's own ellipsis reads as the goal (`goalSeen`: a painted prefix ending "…").
    Decision 13 allows a measured goal; any other cut reads as what is painted. The old read
    accepted every cut, so this is stricter.
- **A new `outside` read:** every glyph the shown form paints lies inside `[data-plan]`'s box.
  - It runs in S1 and S2 (`wordsHold`, on every page they open) and in every S4 page.
  - S4's live answer is the longest goal on record, three names and the lead's role form at 72 or
    51.
  - The longest rest records are a new S4 test: sprint 4 (the 137-character goal) and sprint 33 (the
    longest signature and merge line), each the newest on records up to it.

### CI under the cap (Important 3)

Shard times on CI, in minutes:

| Run | Shard 1 | Shard 2 | Shard 3 | Shard 4 |
|---|---|---|---|---|
| df93e44 | 22.9 | 25.7 | 22.0 | 26.7 |
| a558633 | 23.4 | cancelled at 30.3 | 19.6 | 26.4 |
| 5708eb6 | 23.9 | 28.6 | 24.6 | 22.6 |

- Playwright splits by test count. Default-mode files are one group each, placed whole and run by
  one worker.
- Shard 2 held S4 × 3, 10.4 minutes on 5708eb6, beside the Log's heaviest specs.
- S4 is split by state, every read kept:
  - `e2e/home-plank-pencil.spec.ts` holds the pencil at every seat, three tests, and sorts into
    shard 1.
  - `e2e/newest-clear.spec.ts` holds the newest plank at every seat, three tests, plus the longest
    rest records, one test. It sorts into shard 3.
  - The reads are shared, assertion-free, in `e2e/lines-clear.ts`. Each spec asserts the same
    eight expects, the old seven plus the fit.
- The count is 592 (148 × 4). The four `--shard=k/4 --list` counts are 148, 148, 152 and 144.
- The simulation takes each test's CI time from the list reporter's logs and sums it over
  `--list --shard=k/4`. Default-mode files and describes are one group, two workers take groups
  in order, and setup is 90 s. It gave 5708eb6's own jobs to within 0.4 min, and df93e44's to
  within 0.8.
- The S4 halves are estimated at half of each third's CI time, and the longest records at 45 s.
  Locally the halves ran at the same size: rest 506 s, pencil 545 s, longest 27 s.

Expected test-minutes, and job minutes in brackets:

| Times from | Shard 1 | Shard 2 | Shard 3 | Shard 4 |
|---|---|---|---|---|
| Mean of the three runs | 48.5 (25.8) | 45.6 (24.3) | 44.5 (24.4) | 47.2 (25.2) |
| 5708eb6's run | 48.4 (25.8) | 44.5 (23.8) | 49.0 (26.5) | 42.8 (23.0) |
| df93e44's run | 48.9 (26.0) | 39.6 (21.3) | 44.4 (24.3) | 48.8 (25.9) |
| a558633's slow shard-2 runner | 48.1 (25.6) | 53.2 (28.1) | 40.1 (22.4) | 50.0 (26.6) |

- The same tree as 5708eb6, by the mean, runs 23.3, 29.5, 22.3 and 25.2.
- Sorting the pencil half into shard 2 as well was also simulated. By the mean that runs shard 2
  at 26.8, and on a558633's runner at 30.2, so both halves leave it.
- What no split reaches is a slow runner. a558633's shard 2 ran the same tests 1.35 times longer
  than df93e44's, and every shard now holds 43 to 49 test-minutes. A runner that slow takes any
  shard past 27.

### Red on 5708eb6, green on forge/118-r6

Each run used this branch's final reads, on a local build with two workers.

- **Red on 5708eb6:**
  - **S2:** on all seven live and open answers the strip is display: none, opens "31The crew's
    page", carries no clock, line or "his AI crew", and its aria snapshot is empty.
  - **S5:** at all 60 windows and states the number's words are missing.
  - **V1, V2 and V5:** the same reads, after the poll's rewrites and on its rest strip.
  - **S4 in pencil × 3:** glyphs outside `[data-plan]` at 1440, 1366 and 1024 in Off, at every
    seat. The longest goal runs 57 to 93 characters past the frame, and 9 to 12 at 1024.
  - **S4 at rest, thirds 2 and 3:** at 1366 × 625 the flat line of sprints 99 and 101 to 110 runs 3
    to 18 characters past the frame, sprint 102's at 1440 too. Decision 8's "every record fits
    at every desk window today" did not hold at 1366.
  - **S4, the longest rest records:** sprint 4 at all three windows, and sprint 33 at 1366.
- **Green on 5708eb6:**
  - B4.16, since the strip carries no role line there.
  - S1, since the newest plank, 117, fits.
  - S4 at rest, third 1.
- **On forge/118-r6 (394e657, which merges cc8b0ce):** home-plank, home-plank-pencil, newest-clear
  and pen-live passed, 20 tests in 12.5 min, with this branch's final reads.
- **Also on 394e657:** live-layer, crew, model-fallback, phone-window and phone-ship ran 52 tests;
  51 passed and one failed, **B4.24**. Its every-text-in-a-token sweep reaches the live strip's
  number at 1440, now that the strip is clipped rather than display: none. The number is "31" at
  decision 10's literal 24 px, which is no token at 1440.
  - The check is right: B2.9 has no exception for clipped text.
  - Forge's fix is `font-size: inherit` on the clipped strip's number from 1024, which changes
    nothing a visitor sees. It was not yet pushed when this round closed.
- **On 669aec1** (Forge's LCD layer, `.face-flat { will-change: opacity }`), these passed: B3.1,
  S1, S2, S3, S5 and S4's longest records. B3.1's grayscale case shows only under CI's LCD
  fontconfig, so this cloud's pass doesn't speak to it.
- **S6's state read, fixed after the hand-off.** Forge's LCD-fontconfig run on 669aec1 passed 23
  of 24. S6 failed with "the state / shows on the face-production site: expected down, received
  live".
  - `reach` caches the feed body, whose asOf is stamped when it is read. `shownOn` judged the
    expected state from that cached body when S6 ran, about 20 minutes later on a loaded machine,
    so the five-minute-old answer read as stale.
  - The fixture server stamps every answer afresh, so the page was right.
  - `reach` now judges the expected state once, with the body, and `shownOn` compares what `/`
    showed then to it. The assertion is unchanged.
  - S6 passes on 5708eb6 with the fix, in 1.5 min.
