# Sprint 131: the plan for "The keel is his" (Quill)

Atlas chose "The keel is his", lettered with Iris's title (`decisions.md` 2). Iris's canvas passes
from 768. Phones keep today's frame and gain the keel's door (decision 4). `ROADMAP.md` ("Next: The
keel is his") has the outcome, what it serves, the stop rules and the budgets.

This file gives each sprint's contents, the kept checks it likely touches by spec file, and what
Va's contract must settle.

**What governs.** The canvas (`direction-iris.md`, https://claude.ai/artifact/UqyxsEwCqeSPYGvsfuw75y)
governs where it differs from my proposal:
- the title's words;
- the keel below the planking;
- the lettering per window;
- the drawer;
- the phone's door.

**Names and tests.**
- **The sprints are Va to Vf.** V is used by no earlier milestone's sprints (B, E to H, J to L, P,
  R, T, U, W and Y are).
- **The suite has V checks.** `pen-live.spec.ts` names its checks V1 to V5. So Probe picks a check
  prefix for Va's contract that can't be confused with them, as La's plan asked of bare L numbers.
- **The suite's size.** It lists 663 tests in 101 files on this branch (`playwright test --list`,
  28 Dec), and CI runs them in twelve shards under a 40-minute cap (#218).
- **The kept-check tables below are from a grep, not a run.** They name the specs that read the
  parts each sprint changes, with their host tests (`q131/host.py` over `e2e/*.ts`). That is a
  start, not the list: sprint 48 grepped three and a full run found seven more. So Probe's contract
  mutant comes first in every sprint (STATE.md), and the contract names every red.

## What production is today (28 Dec, live on sprint 131)

**My measures** (`proposal-quill.md`; scripts `q131/first.mjs`, `crew.mjs`, `room2.mjs`, `lens.sh`):
- **"AI" said of the crew:** every such line is 13 px, at all six windows. The largest "AI" is the
  role, at 18 to 21 px.
- **The share of 13 px** in the characters painted in view: 75% at 1440 × 900, 76% at 1366 × 625,
  78% at 1024 × 768 and 67% at 390 × 664.
- **The keel's label:** "Keel: his rules", 13 px, 100 px wide. It is not a link, and has a 0 × 0
  box at 768, 390 and 320 (`components/ship-key.tsx`, `keel`).
- **What the checks are** is first said by the revisions key's "his rules" link, at y 1147 at 1440
  and y 1733 at 390. `/crew#keel` is at y 1231 and y 1527. `/` has no `id="keel"`.
- **Lens** (GitHub, by run title) on the 22 aboard at rest, sprints 109 to 130:
  - "changes" on 13 planks, 41 runs;
  - by sprint: 129 9; 121 7; 118 5; 119 and 130 3 each; 112, 120, 124, 125, 126 and 128 2 each;
    109 and 114 1 each.
- **His own call:** 14 sprints, 1 to 36, the last merged 31 Oct (#91).
- **`content/`** changed only in the seed, #25 and #98.
- **Bytes:**
  - the live `/` served 34,069 B brotli (251,220 B raw);
  - the chunk was 192,415 B after Ld (not re-weighed since).

**Iris's measures** (`direction-iris.md`):
- **Production's scores:** 9.0 at 1440, 8.9 at 1366, 8.7 at 1024 and 768, 8.4 at 390 and 8.0 at
  320.
- **The contact links' foot:** 868.2, 598.1, 751, 434.3, 649.9 and 558.5. The canvas moves none
  of them.
- **The room under the links on phones:** 14.1 px at 390 × 664 and 9.5 px at 320 × 568.

## The rules every sprint shares

- **Nothing above the band moves.** Every box above the band keeps its words, order and place to
  0.5 px at every `HEIGHTS` window (`e2e/first-screen.ts`, 25 rows).
  - Every contact link keeps its foot: open or closed, at rest or live.
  - The canvas measured 0 of 71, 71, 74, 50, 35 and 17 boxes moving at the six windows.
- **The line comes from the record.**
  - At rest: "His AI crew laid plank N. The keel is his.", where N is the newest merged plank.
  - Live: "His AI crew is drawing plank N. The keel is his.", where N is the pencil's.
  - With the feed down: the newest merge record's plank.
  - The server and the chunk's live swap write the same markup from one rule. That rule is briefed
    word for word to Forge and to Probe's oracle (STATE.md, "A rule two places implement").
- **A count prints only if it equals the oracle.**
  - Lens's count is read from committed `merge.json` records, never from GitHub at build.
  - Probe's oracle counts check-run titles ("Lens: changes"), not conclusions.
  - A plank with no record counts as none and says so in the contract.
- **Facts stay HTML.** The title, the keel's words and the open keel are in the server's HTML, so
  they read without WebGL, script or motion. Off, reduced motion and no WebGL each get a composed
  still.
- **Any ship outside `/` stays as it is.** These specs run unedited as guards that the change is
  `/`'s only:
  - `/crew`'s keel (`keel.spec.ts` K1 to K6, `keel-ways.spec.ts` K9 to K12, R3 and R5);
  - `crew-hull`, `crew-model`, `log-model`, `log-yard` and `log-riffle`.
- **Phones are no worse than production (decision 4):**
  - the links' foot stays at 649.9 at 390 × 664 and 558.5 at 320 × 568;
  - nothing is added above the links at 375 × 548 or 360 × 560 (Iris's point);
  - Iris's phone score holds at 8.4 or better at 390 and 8.0 at 320.

## The sequence

### Va: The title (M, Forge)

**The visitor's outcome:** from 768, at rest, the first window reads in this order: the name, then
in the name's face "His AI crew laid plank 130. The keel is his.", then the ship. During a run it
reads "is drawing plank 131". A returning visitor sees the new line, with a different number on
almost every visit. Phones are unchanged.

**Contents:**
- **The title**, as server HTML in reading order after the title block, in the h1's face at 700.
  It needs no new font file (B1.10).
  - Sizes by form: 48 px at 1440 on one line, 40 px at 1366 on two lines broken before "The keel
    is his.", 40 px at 1024 on one line over the stern, and 32 px at 768 in the strip.
  - The number is boxed: in ink at rest, dashed in pencil live.
- **It replaces the face's `aria-hidden` number** (`data-face-n`, both forms) and the caption's
  "His AI crew rebuilds it…" sentence. The caption keeps "The Theseus is this site" and the since
  count.
- **The chunk's live swap** (`lib/model/pen-live.ts`) writes the same markup at the ends: rest,
  down, failing.
- **The crew's command line leaves `/`.** Who is at work, and when, stay (sprint 130's gap 6).
- **Rider (decision 2): the display face paints.** On 2 of 9 cold loads the name painted in the
  fallback, because both font files landed after `display: optional`'s 100 ms window. The title
  doubles that cost.
  - The outcome: the name and the title paint in Sofia Sans Extra Condensed on every unthrottled
    cold load.
  - It is read with CDP's `CSS.getPlatformFontsForNode` on unrouted loads (my sprint 130 lesson: a
    fulfilled document drops the `Link` preload header).
  - How (preload, the face's descriptor) is Forge's call within B1.10's one import and 86,016 B.
- **Rider (Later): at 1024 × 768 the face clipped its goal's last glyph** and erased the band's top
  rule. The title takes the flat face's place there, and the goal moves to the column.

**Kept checks it likely touches:**

| Spec file | What it pins |
|---|---|
| `ship.ts` (helper) | The caption strings (`CAPTION`, the 13 px sentence) read by F5, W9, B1.2, B1.5, B2.3, B5.4 and W6. Rewritten with the title's rule, same strength |
| `phone-ship.spec.ts` | F5 (the desktop caption's words at 1440, 1366 and 1024) and F6 (the oracle over fixtures) |
| `sheet.spec.ts` | B1.2, B1.5, B2.3 (Contact and the Tab stops: the title adds none), B1.10 (one type family, two woff2 within 86,016 B) |
| `ships-log.spec.ts`, `window.spec.ts` | B5.4, and W6/W7 (still, name first, sweeps at 1366 × 625 and 1536 × 715) |
| `home-plank.spec.ts` | S1 to S3 (the face's two forms, one held box, signed while live) and S5; the face's number goes |
| `full-size.spec.ts` | FS3 (three forms from 1024), FS4 (the 2D sheet is the same ship), FS6 (the newest face's date) |
| `pen-live.spec.ts`, `pen-live.ts` | V1 and V2 (the swap and the ends): the title is swapped too. The tool line's clauses retire with gap 6's reason |
| `live-layer.spec.ts` | B4.17 (the ship key) and B4.23 (server-rendered, no new client code) |
| `home-plank-pencil.spec.ts`, `newest-clear.spec.ts` | the pencil's fit at the widest clock. The title's live form is read at the widest digits too |
| `tablet-window.spec.ts` | W14 and W17: the 768 strip takes the 32 px title |
| `makers.spec.ts`, `makers.ts` | MK5 (nothing else moves at `HEIGHTS`): the face leaves 1024's flat place |
| `headings.spec.ts`, `plain-words.spec.ts` | The outline and the words on `/`. The title is a `p`, not a heading, unless the contract argues otherwise |
| `ship-moment.spec.ts` | E23 (the HTML's gzip), re-recorded with the reason |
| `trials*.spec.ts`, `lib/trials-fits.ts` | The fits' words about `/`'s band. The links don't move, so the sweep should hold. The contract re-reads FS7 and T19 |

**Stop rules:**
- **Va reverts** unless my cold read finds, on every load, the role and employer within 2 s at
  1440 and 390, and "built by AI" at 16 px or more within 3 s at 1440. The line must not be read
  before the role.
- **CI re-measures decision 4's margins for the title:**
  - the line's 40 px against 39 at 1366 and 1024;
  - 1024's key at 3.3 px above the band's rule;
  - the title about 9 px over the sheer.
- **Iris reads Va as better than production** at every window from 768.

### Vb: The keel (M, Forge with Pixel)

**The visitor's outcome:** under the planks lies a timber in ink, the one the crew never replaces.
From 1024 it is lettered "His rules: nothing merges until the tests, his gate and Lens pass." On
phones it is drawn, not lettered.

**Contents:**
- **The keel's timber**, a path in the 2D sheet and one mesh under the planking in the 3D:
  - it follows the hull's bottom run, from the stern's turn to the forefoot, wherever the bottom is
    within 0.55 of level over 12 px;
  - its depth is 6 px at 1440, 5 at 1366, 4.5 at 1024 and 768, and 3.5 on phones;
  - it has square ends and a lit edge (the film at 45%);
  - in dark, Iris asks to try one step darker than the outline's light ink.
- **The lifts.** The band's drawing and model rise 22 px at 1440 and 5 px at 1366, together, by
  `top` and `bottom`. A transform makes the canvas a stacking context over the plank numbers.
- **The keel's words per form (canvas point 4):**
  - 1440: two 16 px lines under the keel's fore end, 100 px clear of any led-out number;
  - 1366 and 1024: rule 1 takes the foot's first line at 16 px, with a leader up from the keel's
    low point, and the foot's "Newest" line goes;
  - 768: rule 1 follows the since line at 13 px.

  Today's "Keel: his rules" leader goes. The words are not yet a link: the open keel doesn't exist
  until Vd (memory: no link into nothing).

**Kept checks it likely touches:**

| Spec file | What it pins |
|---|---|
| `ship.ts` | `KEEL_WORDS`, read by F5, W9, B1.8, B2.3 and `plan.spec.ts`'s contrast list |
| `plan.spec.ts` | B1.4 (one inert drawing), B1.8 (no script, nothing moves) and the keel's contrast read |
| `full-size.spec.ts` | FS1 and FS2 (the hull's box and the title block). The lift moves the box 22 px, not its size, so the rewrite keeps the area floor |
| `sheet-foot.spec.ts` | K1, K3, K7 and K8 (the foot's lines, nothing above moves, CLS 0). The foot's two lines keep their box heights (48 and 53.5 px) |
| `home-merge.spec.ts` | I2, the foot's lead after a merge |
| `phone-window.spec.ts` | W9 (every lettering span inside the drawing below 768) and W11 |
| `window.spec.ts` | W6 and W7: `RIDES` names `[data-keel]` as lettering that rides the canvas |
| `card-light.ts`, `card-light.spec.ts` | CL1 to CL7: the lit edges and the film shadow. The keel's edge is a new lit edge |
| `makers.ts`, `makers.spec.ts` | MK5 at `HEIGHTS`: the key's rows close from 21 to 19 px at 1024 |
| `laid-open.spec.ts` | X5 (the keyboard and readers) and the key's opacity read |
| `model-cost.spec.ts`, `card-light.spec.ts` | the chunk's bytes and draws: the keel is one draw |
| `crew-hull.spec.ts`, `crew-model.spec.ts` | `/crew`'s hull draws from the same `lines-plan.tsx`, and must not grow a keel unless the contract says so |

**Stop rules:**
- **CI re-measures decision 4's margins for the keel:**
  - its clearance from 115 at 1024 (5.6 px against Ha's 4);
  - the 1366 bow tip at 4.7 px under the band's top rule;
  - 1440's score of 9.25 against 9.2, read by Iris on the branch.
- **The keel is cut back to the 2D** if the mesh goes over the chunk's share or a ninth draw.

### Vc: The keel's record (M, Forge; Probe's oracle)

**The visitor's outcome:** the keel says what its rule did: "Lens sent back 13 of these 22 planks,
41 times." It is whole at 1440 and in Off, and short at 1366. A returning visitor finds the count
moved.

**Contents:**
- `.crew/sprint/32/merge-record.mjs` also records each merged PR's `lens` run titles (changes,
  ship) in its `merge.json`, and backfills the 22 aboard.
  - It is the crew's path: CODEOWNERS leaves `/.crew/sprint/` to the crew.
  - Its test is `owners-call.test.mjs` beside it.
- `lib/` reads the counts for the planks aboard at build. The keel letters them, and the 1024 form
  carries none.

**Kept checks:** `log-dates.spec.ts` (B5.12, B5.16 and B5.26 read `merge.json`), `sheet-foot.spec.ts`
K1, `full-size.spec.ts` FS6, and E23. Probe's oracle is new.

**Stop rule:** a count that differs from the oracle on any fixture doesn't print.

### Vd: The keel opens (M, Forge)

**The visitor's outcome:** a press on the keel's words, on "the checks alone" on a face, or on the
phone's Rules door opens `/#keel`. It is a drawer over the band's sky whose foot is the keel lying
flat, with each rule, what enforces it and what it did. Pressing rule 1's record marks its planks
"129 ×9".

**Contents:**
- the drawer, by `:target`, with no script, at every width;
- its doors;
- the records for rules 1 to 3, with rules 5 and 6 labelled "Guidance only", and a link to
  `/crew#keel`;
- the marks by `:has(:target)` (the faces' pattern, `components/open-faces.tsx`);
- the fold to the pressed rule at 1366 and 1024;
- the phone's Rules door: 44 px at 390, and the second row's end at 24 px at 320.

**If the contract counts more than three mechanisms, the marks become Vd2**, as Lb split.

**Kept checks it likely touches:**
- `keyboard.spec.ts`: B2.3's 37th Tab stop and `tabUntil`'s bound. Count the new stops.
- `invariants.spec.ts`: B2.9's 24 px targets and its essential exception.
- `ship-moment.spec.ts`: E22's last clause, that nothing in `[data-plan]` or `[data-model]` is a
  Tab stop or a link outside aria-hidden.
- `every-face.spec.ts` X1 and `laid-open.spec.ts` X1 to X7: the faces' `:target` and Back closing
  what opened.
- `band-walk.spec.ts` WK1 and WK4, and `phone-frame.spec.ts` PF2 and PF4: the phone strip's
  doors.
- `phone-ship.spec.ts` F4.
- `crew.spec.ts` B4.8, which allowlists every href on `/crew`. It is unchanged, but grep every
  allowlist of `#keel`: B1.5, B2.3, B4.24, B4.49, B5.6, B5.9, B5.25, P8 and PF2 cite it.

### Ve: The keel comes out (M, Pixel)

**The visitor's outcome:** in Full, pressing the keel lifts it out of the hull and lays it flat as
the drawer's foot, as a plank comes out. Calm fades it, and Off and reduced motion cut to it.

**Riders from Later, in the same labels code:**
- live on a phone, the newest plank's boxed number is cut by the band's edge (sprint 130's gap 1);
- a phone's first 5 s are mid-replay, with a number no longer aboard (gap 2);
- the 3D leaders of 6.0 and 6.1.

**Kept checks:** `laid-open-motion.spec.ts` (Q-series), `motion.spec.ts` B3.16, `ship-moment.spec.ts`
G1 to G7, E21 and E22, `loft-arrival.spec.ts` MI1 to MI12, and the chunk and draw checks.

**Stop rule:** it is cut if it goes over the chunk's budget, reads as a flip card, or delays the
loft or the replay by a frame. The keel then opens flat, as Vd leaves it.

### Vf: The demo (S, Quill)

- Cold reads at the six windows, at rest and live, first visits and returns from Va's merge, with
  and without script, on unrouted loads for type.
- The count read against GitHub on the day.
- Sprint 130's seat table is the returning-visit baseline.

## Budgets (with their checks)

| Budget | Check |
|---|---|
| 0 B of script on `/` outside the chunk | B2.10 |
| The chunk at most +3 KB gzip across the milestone (the keel's mesh and unloft), from the size at Va's start, cap 250,000 B | `model-cost.spec.ts` B3.6, re-recorded per sprint with its reason |
| At most 8 draws a frame, the keel one of them | the chunk's draw check (CL6's quality step reads phones) |
| `/`'s HTML at most +3 KB by E23's gzip across the milestone | E23, re-recorded with each reason. Weigh as served, never by local q11 |
| CLS 0, the LCP element text, INP at most 200 ms (slow profile), a visible answer within 100 ms | K8, B1.4, the existing INP and answer checks |
| The contact links' foot unmoved: 868.2, 598.1, 751, 434.3, 649.9 and 558.5 | B1.1, FS2, W11 and the trials sweep |
| One line count per state per window, at the widest digits | new in Va's contract |

## What Va's contract must settle

1. **Decision 4's thin margins, as CI checks**, each with its window and its threshold:
   - **in Va:** the line's 40 px at 1366 × 625 and 1024 × 768 against 39; 1024's key 3.3 px above
     the band's rule; the title's about 9 px over the sheer at 1024;
   - **in Vb:** the keel's 5.6 px from 115 at 1024 against 4, and the 1366 bow tip's 4.7 px;
   - **1440's 9.25 against 9.2** is Iris's score, not a CI number. She reads it on Va's branch (as
     better than production) and on Vb's (against 9.2). A miss reverts the sprint, as decision 4
     says.
2. **Iris's 375 × 548 and 360 × 560.**
   - Both are in `HEIGHTS` (sky 319.4, band 113.3 and 109.5, foot 58.5).
   - The contract measures the links' foot and the strip there before and after, and pins that Va
     adds nothing above the links at either.
   - Vd's Rules door is measured there too. It must sit in the strip's existing row, not a new one.
3. **The title's rule**, written once for the server and the oracle: which N at rest, live and
   down, the boxed number's two styles, and each form's line count. The widest digits are 888 and
   the widest live clock.
4. **Where screen readers hear the title.** The face's number was `aria-hidden`, and the title is
   read. The contract says whether it is read once, in reading order after the title block, and
   that the live strip doesn't say it twice (STATE.md, sprint 118's lesson).
5. **The font rider's measure:** cold contexts per window, unrouted, with the share that paints the
   display face before and after.
6. **The command line's retirement:** which clauses in `pen-live.spec.ts` and
   `home-plank.spec.ts` S2 pin the tool line, mapped clause to host test for Lens with gap 6's
   reason.
7. **The contract mutant.** A bare title on a scratch build, run against the unedited suite. The
   contract names every red.

## What this plan didn't verify

- The kept-check tables come from a grep over selectors and strings, not a run.
- The chunk's size wasn't re-weighed after Le.
- The Lens count was read once, live on 28 Dec. Vc's backfill re-reads it.
