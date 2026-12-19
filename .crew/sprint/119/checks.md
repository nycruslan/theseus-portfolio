# Sprint 119: the checks, and what they retire, narrow or re-record (Probe, for Lens)

The contract's checks are X1 to X7 (prefix X, unused in `e2e/` before). X1, X3, X4 and X5 are the
new `e2e/laid-open.spec.ts`. X2 is E22's rewrite and X6's costs are in G7
(`e2e/ship-moment.spec.ts`). X7 is folded into V1 (`e2e/pen-live.spec.ts`).

The oracle is `e2e/open-face.ts`. It states the contract's rules 1 to 3 from the records alone
(`e2e/retros.ts`: the seats by ORDER, the revision cells, `wentWrong`, `merge.json`) and imports
nothing from the page:
- rule 1, every merged plank aboard in merge order (sprints ascending, the undated newest last);
- rule 1's cut to the newest K, with K read off the page and held to at least 8;
- rule 2, the words: the number, goal, `Drawn/Checked/Tested who`, "Merged on …", "Laid d Mon,
  HH:MM UTC" only with a merge record, and the first `wentWrong.what`. No other words are allowed
  beyond the labels "signed by his AI crew", "Went wrong" and "Sprint";
- rule 3, the steps either side, none at the ends.

The hooks are interface.md's: `[data-open-face="N"]`, with #N's target in it. Iris's direction and
Atlas's rulings (decisions.md 4 to 6) are read as the spec's header says.

## The suite's count and shards

The count goes from 592 to 596 (149 × 4). The four new tests are `laid-open.spec.ts`'s X1, X3, X4
and X5; X2, X6 and X7 fold into E22, G7 and V1.

`laid-open` sorts between `keyboard` and `large-font-bar`, in shard 2, which has the most room.
The estimate below sums CI's per-test times from run 50357849265 (5b46f76, the last green on Ha)
over `playwright test --list --shard=k/4`, read with `PLAYWRIGHT_PREBUILT=1` as CI reads it.

| Shard | On head | With the new file (its tests not yet timed) | First and last file |
|---|---|---|---|
| 1 | 24.2 min | 24.4 | agent-record to keel-ways |
| 2 | 19.0 | 18.8, plus laid-open | keel to log-record-labels |
| 3 | 25.0 | 25.0, plus V1's X7 (one Full page and four 30 s ticks, about 30 s) | log-record-labels to pen-live |
| 4 | 23.6 | 22.9, plus E22's rewrite (1.3 min before) | phone-ship to window |

The new tests' times were read on this machine with 2 to 3 workers and a builder's load beside
them, so CI's will be lower:
- X1: 409 s on the contract-shaped mock, 262 s on head, where it reds early on every window.
- X3: 93 s.
- X4: 331 s.
- X5: 44 s.

That is about 15 test-minutes, or 7.5 on shard 2's two workers, which puts shard 2 at about 26.3
minutes against 27. **Read shard 2's time on the build's first CI run.** If it passes 27, X1's
per-plank landings at 1366 and 1024 are the first to share a document.

## New

| ID | What it holds | Where |
|---|---|---|
| X1 | Every address opens its face. On closed `/` the faces are the newest aboard (all 22, or rule 1's cut to at least 8), each 2D press link goes to `#N`, and a cut plank keeps `/log/N`. On a fresh load of `/#N`: exactly one shown face, N's; outside aria-hidden; holding #N's target; its words are the record's and nothing more, and also on `/log/N`; its controls are Its record, Put it back and the steps, in that order, with Put it back going nowhere that scrolls; the seat is open (its 2D link hidden, its hull number the one boxed). `/#abc`, the newest plank no longer aboard and the live fixture's pencil show none, and the pencil's seat has no face | scripts off, and Off with WebGL refused; 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664, 320 × 568; default server and the live fixture |
| X3 | A shared address lands still. On a cold load of `/#N` (newest and oldest with a face), 2 s after load: scrollY 0; the h1, the shown contact links and the face's painted extent wholly in the first window; CLS 0; LCP is text in main outside the drawing. In Full, a landing doesn't play the replay or set `theseus:seen` | Full and scripts off, the five windows; the replay read at 1440 × 900 |
| X4 | Opening moves nothing else. The contact links, the boxes above the band and `[data-plan]`'s box equal the closed page's to 0.5 px (page coordinates). Below 1024 the face lies inside the band's, the strip's and the since line's place, and at 320 × 568 its controls are 44 px and in the window. CLS is 0 across an open and one Back | Off with WebGL refused, every face at the five windows and W8's, three faces at each of H10's 61 widths; Full with the newest open at 1440 and 390 |
| X5 | The keyboard and screen readers without script. The stop before the foot's `/log` is the door (`#<newest>`, outside every face, seen, ringed); Enter opens that face; the next Tab is the face's first link. The face's number, goal, signatures and "went wrong" are in the accessibility tree. No hidden face's link takes focus. Face links are at least 24 px from 1024 and 44 px below, each with a whole ring of at least 2 px. Axe is clean with a face open (one exception below). Every word is at least 13 px and 4.5:1 on its ground | scripts off at the five windows; axe and type in Off with WebGL refused, at 1440 and 390, light and dark |

## Rewritten or grown (same strength or more)

- **E22 → E22 with X2** (`ship-moment.spec.ts`). It keeps the same three named planks, both
  windows, both modes and the touch drag. Ed's gap 4 is the reason: a press left `/` for a
  22,592 B page.
  - **Changed:** "goes to /log/<n>" becomes "goes to /#<n> with no caught document navigation".
  - **Added, each red on head:**
    - the face is shown within 100 ms of the release, and the history moves one entry forward
      (`navigation.currentEntry.index`, since after a Back `history.length` doesn't grow);
    - one Back gives `/` closed, the boxes as before to 0.5 px, and scrollY unchanged;
    - a tap on the newest at 390;
    - Put it back closes the face the same way;
    - a step opens another face, and one Back returns to the first;
    - Ctrl, Shift and the middle button open a new tab and leave `/` closed. From Full the new tab is
      `/log/<n>`, as on head (the chunk's sheetUp). From Off it is `/#<n>`, with the face open there.
      **Narrowed, for Lens (decisions.md 7, Atlas's ruling):** the contract's "Cmd, Ctrl, Shift or
      the middle button opens `/log/N` in a new tab, as today" now holds in Full only. Off's press is
      the 2D `<a href="#N">` and Off loads no chunk, so sending it to `/log/N` would need script on
      `/` outside the chunk, which B2.10's 0 B rules out.
    - the original and the pencil open no face either;
    - on the early site, `/#<the number the ghost hull gives an original seat>` shows none.
  - **Unedited:** the "scripts fetched by Full's presses" clause and the last clause (inertRead:
    nothing in `[data-plan]` or `[data-model]` is a Tab stop or a link outside aria-hidden), as
    decisions.md 4 keeps the closed face inert.
- **G7** (`ship-moment.spec.ts`) gains X6's two shares, measured by its own methods:
  - the chunk at most +256 B gzip -9 over Ha's 184,984 B. The contract says 184,781, but G7's own
    read of Ha's merged head is 184,984 B, in CI (run 50357849265 on 5b46f76) and here (9456c72).
    At the contract's figure Hb1 would have 53 B, not 256;
  - `/` on the default server, as served gzip, at most +4,096 B over Ha's 31,146 B. That figure is
    my read of 9456c72's build (records to 118) with E23's method. A merge moves it by its goal's
    bytes.
- **V1** (`pen-live.spec.ts`) gains X7: answered live on N, then live with no run number, then
  live on N, then resting, the distinct `[data-boxed]` numbers equal the face's `data-plank-n`
  after each. The bug is Lens's nit at `lib/model/pen-live.ts:442`: `toRest` boxes the rest
  plank's spans, and the next live answer toggles only the served spans.
- **B2.3** (`keyboard.spec.ts`): 37 becomes 38, with `#<newest>` after the fifth note and before
  the foot's `/log`. `tabUntil`'s default bound goes from 37 to 38.
- **The Off press link's matcher.** `^/log/(\d+)$` becomes `^(?:#|/log/)(\d+)$`, with the same
  structural rule (`tabindex=-1`, an aria-hidden ancestor, wrapping
  `path[data-plank][data-sprint=N]`) in:
  - B2.9 (`invariants.spec.ts:193`);
  - `keyboard.spec.ts` 226, 271 and 409;
  - B4.17 (`live-layer.spec.ts:900`);
  - B1.4 and C9 (`plan.spec.ts` 682 and 1587);
  - `readPlan` (`plan.ts:175`);
  - `sheet.spec.ts` 1864 (B1.6's ink read) and 1923 (B1.6's hover loop; the contract named 1862's
    neighbour, and this is the same matcher).

  `/log/N` stays accepted because rule 1 lets a cut plank keep it. Which plank gets which form is
  X1's to pin, so the matcher doesn't loosen what a plank may be.

- **Kept checks the mutant found reading the door's Tab stop or the closed faces** (the contract's
  "Reds named before the build", 10 to 15):
  - "forced colors keep exactly one ring", through `tabUntil`'s bound (38);
  - B4.24's Tab order: the door after the systems, and the offsets 2 to 3;
  - B4.49's replay link's place: the door, then [3, 1, 1];
  - F7's Tab stops at 1440 × 900: 34 to 35;
  - W10's walk from 1024: one stop more, its href `#<n>`;
  - B2.7's print read excludes `[data-open-face]`.

  Each keeps its assertions and adds the door's place. B2.7 is narrowed by the hidden faces, which
  are hidden on screen as on paper and read open by X1. **For Lens.**

- **`laid-open.spec.ts`'s skip guard** (`test.skip(Boolean(process.env.PLAYWRIGHT_BASE_URL), …)`,
  line 64): a new spec, so not a kept check weakened, but named for scope.mjs's testNotes. It skips
  under `PLAYWRIGHT_BASE_URL`, as `home-plank.spec.ts` and `pen-live.spec.ts` do. X1 to X5 read the
  default server (the down state, 22 aboard) and the live fixture, which only this checkout's
  build gives. A deployment serves another state. CI runs them with no base URL, so they always
  run there.

## Re-recorded after the build

- **E23's early-site pin is re-recorded** (`BASE.earlyHtmlGzip`, from 30,164 B to 35,370 B;
  `HTML_BUDGET` stays 256 B). The contract asks for this re-record with the measured figure
  (decisions.md 11).
  - **Why it grows:** the open faces, the door and the seat rules add markup to the early site's `/`
    too. There the newest 12 of its 16 merged planks keep a face, since rule 1's cap of 12
    (`lib/open-faces.ts`) holds on every site, as on the default server.
  - **The figure:** G7's own read on forge/119 at efe43e1, with Pixel merged at 2e3c928, is
    35,370 B, +5,206 over Ha's pin.
  - **The default server on the same build:** 35,090 B, +3,944 over Ha's 31,146, within Hb1's
    4,096 (G7's X6 clause).
  - **Script:** unchanged at 2,039 B over a 404 (B2.10).

## Retired

None.

## Narrowed

- **X5's axe** sets aside colour contrast only on nodes inside
  `main > [data-plan][aria-hidden="true"]` that aren't the open plank's number or boxed. This is
  the veiled hull lettering, which the direction sets at 2.8:1 (light) and 3.9:1 (dark) under an
  open face by design (direction.md 5). Each node set aside is listed in the "X5 veiled"
  annotation. **For Lens to accept, put by Atlas.**

- **X1's open seat (decisions.md 9, Atlas's ruling).** The direction says the open plank's link
  is hidden and its number boxed. With no script, `:target` can't move `[data-boxed]`, and the
  plank stays the seat. So X1 reads both as painted:
  - the plank's `path[data-sprint=N]` in the shown drawing has fill-opacity 0 and a 1.5 px stroke in
    ink;
  - exactly one number in `[data-plan]` has an outline wider than 0, and it is N.

  It doesn't read the link as hidden or check `[data-boxed]` (e2e/open-face.ts `seatRead`).
- **X1's open seat from 1024 only (decisions.md 11, Atlas's ruling).** Below 1024 the face takes
  the ship's place (direction 2), so no seat shows, and the narrow drawing letters only the newest.
  X1 reads the seat at 1440, 1366 and 1024 in both modes. At 390 and 320 it reads the face, its
  words and controls, and nothing of the seat.
- **F7's MAIN_CHILDREN** gains one plain `div` (`.open-faces`, the open faces' wrapper outside
  aria-hidden) between the key plan and the foot record. The stops at 1440 × 900 are 35, the door
  included. The faces are `<article aria-label="Sprint N">`, so B2.9's sections are unaffected.
- **B1.6's door exemption (decisions.md 11, Atlas's ruling).** B1.6's "links outside the bar
  that aren't underlined" no longer reads the door: an `a.face-door` to `#<n>` in no face. It is
  the closed face's number, a mark like the drawing's press links, so it carries no underline (Iris,
  direction 1: "no underline, a target of at least 24 × 24"). It stays in B1.6's ink and hover
  reads. A new clause holds its address to the newest plank's (`#${STEPS.at(-1)}`), so the
  exemption can't cover any other link.
- **E22 after a cut plank's press.** The caught `/log/N` navigation, answered 204, left Playwright
  waiting on it before the next click ("waiting for /log/101 navigation to finish"). That made Put
  it back's click time out on forge/119, and the check was at fault, not the build. E22 now opens
  `/` afresh after that press, and the reload's own scripts are kept out of Full's "no script"
  read.
- **Fix round on forge/119 (Probe's harness, not the build).** Three changes:
  - **X1's seat read** compares colours as painted pixels: the stroke serialised as
    `color(srgb …)` and the ink as `rgb(…)`, so equal colours read as different.
  - **E22 and rule 1's cut.** A named plank without a face presses to `/log/N`, as rule 1 says. With
    12 faces, E22's "oldest wash" plank, 0.2 (sprint 101), has none. E22 now also holds the page to
    at least 8 faces, with the newest pressed plank among them, so a page with no faces can't pass.
  - **X5's type** reads only painted words and skips runs set at 0 px. The phone face keeps
    "· Laid" and ", HH:MM UTC" in its text for screen readers and X1, and shows only the day
    (direction 2). **For Lens:** a word at 0 px isn't shown, so it can't be under 13 px to a reader.
- **Rule 1's cut (decisions.md 9).** 12 faces fit the budget (107 to 118). X1 reads the count off
  the page and holds it to at least 8, the newest. Every older plank's 2D press link stays
  `/log/N`, and its `/#N` shows no face.

## Fix round 2 (decisions.md 12)

- **Lens's Importants, as checks, each red on f1379b8:**
  - **X4, closing replays nothing.** With WebGL refused and motion allowed, in Full stored and in
    Off, on `/` with the week's beats (`data-out`), 300 ms after one Back and after Put it back, no
    2D plank link has a running animation (`getAnimations({ subtree: true })`). The refusal is
    held without finishing the beats (`beats: true`), so a restarted beat is seen.
    - **Red on f1379b8:** 102 running animations after Back (laid-in, laid-out, laid-clip,
      laid-pencil on the links) and 97 after Put it back, in Full stored.
    - Off stored reads 0.
  - **E22, a tap on the face's words is no press.** At 390 in Full, after the tap opens the newest's
    face, a tap on its goal, at a seat-map point where a plank lies under it, must leave the
    address and the face as they were.
    - **Red on f1379b8:** the tap caught a navigation to `/log/101`, the plank under the goal.
    - After a caught navigation E22 reopens `/`, so the reads after it start clean.
- **Lens's nit:** E23's reason now says 12 of the early site's 16 merged planks keep a face (the cap
  in `lib/open-faces.ts`), at `ship-moment.spec.ts`'s pin and here. `laid-open.spec.ts`'s skip
  guard is named above.
- **Page loads shared, no read dropped:**
  - **X1:** a plank with a face still lands fresh (`/#N`) at every window and mode. A cut plank,
    `#abc` and the plank no longer aboard are read by a fragment jump in the shown document, which
    `:target` reads the same way.
  - **X4:** H10's 61-width sweep is read in one document, resized 1 px at a time. Each width is
    closed again (a jump to an address no element carries) before its closed read. The five
    windows and W8's phones still load fresh.
  - **Times:** on this machine, with 3 workers and another agent's suite beside it, X1 took 153 s
    (174 s in CI before) and X4 150 s with its new clause (144 s before).

## CI's cap: the shards (decisions.md 12)

**The build doesn't slow pages.** I timed three tests the change doesn't touch, one at a time on
one port, alternating main's build (9456c72) and the sprint head's (f1379b8), with the machine's
load at 3 to 13 from other sessions:

| Test | main | f1379b8 |
|---|---|---|
| B5.19 on /log/13 (2 tests) | 2.4 + 4.9 min | 2.5 + 4.6 min |
| Y6 on /log | 2.8 min | 2.1 min |
| N4 the write | 1.7 min | 1.8 min |

**So the 38% is the runner.** On run 50397490682 the common tests ran slower across the board,
`/log`'s included. My memory has a slow runner at up to 1.35×.

**Estimate** (`playwright test --list --shard=k/4` on 45da598 and its successor, summed over CI's
per-test times):
- **Ha's run (50357849265) supplies every test both runs know.**
- **New tests** are scaled from run 50397490682 by 1/1.38. X1, X3, X4, X5 and E22 are taken at
  110, 48, 90, 44 and 110 s.

| Shard | At Ha's speed | At f1379b8's speed | Tests |
|---|---|---|---|
| 1 | 24.4 min | 34.2 | 150 |
| 2 | 21.3 | 30.5 | 148 |
| 3 | 25.0 | 31.6 | 154 |
| 4 | 23.8 | 33.1 | 144 |

- **At Ha's speed, every shard is under 27 minutes** with about 1.5 minutes of setup.
- **Shards 1 and 3 are Ha's own:** none of this sprint's checks is in them but V1's X7 (about 30 s
  in shard 3).
- **At the slow runner's speed, no shard fits 30 minutes.** That would need about a quarter of
  every shard cut, which no single spec can give.
- **Renaming doesn't help:** renaming `laid-open` (plank-open, open-plank, sheet-open, home-open)
  moves only its own four tests, and each name lands them in a fuller shard than shard 2.
- **What's left:** rerun the cancelled shards once, as STATE.md says. The cap or the split is the
  owner's (`ci.yml`, `playwright.config.ts`).

## Fix round 3 (Lens on 26325a1)

- **Lens's Important, the door in forced colours: reproduced, and red on 26325a1.**
  - **The check:** X5, in forced colours, Off with WebGL refused, at 1440 × 900 and 1024 × 768, on
    the default server and on the live fixture (a run, the closed face the pencil's). The door's
    box, 2 px out, is shot with the door and again with it hidden, and must be the same.
  - **On 26325a1:** 745 and 615 px differ at rest, 728 and 586 during a run. Forced colours fills
    the door's unfilled number in LinkText: a blue "118" painted over the face's black one at rest,
    and over the pencil's number during a run. I checked the 1440 rest pair by eye; the run's
    pairs I read by pixel count only.
  - Forge is fixing it.
- **Lens's nit, `.band-keel` at 0.45 under an open face.**
  - **Why X5's axe missed it:** axe can't settle its ground, so its colour-contrast puts it under
    "incomplete", not "violations".
  - **Now:** X5 reads every incomplete colour-contrast node outside aria-hidden by hand, with every
    ancestor's opacity applied, against 4.5:1 (3:1 large).
  - **On 26325a1:** `.band-keel > span` reads 2.81:1 at opacity 0.45 in light and dark. That's the
    only one of the 98 nodes (at 1440) and 57 (at 390) under its floor.
- **Lens's nit, X6's HTML read is now a note (narrowed, for Lens).**
  - G7 still reads `/` on the default server and annotates it against Ha's 31,146 B, but no longer
    gates on it.
  - **Why:** today's records grow with every merge's retro. This sprint's own close-out has about
    150 B to spare, so a fixed pin turns red on the next merge.
  - **Hb1's 4,096 B share was met on its build:** 35,090 B, +3,944, on efe43e1 (above).
  - **E23 holds any later growth** on frozen records (the early site), +256 B over its re-recorded
    35,370 B.
- **CI's cap on 26325a1:** shards 2 and 3 passed (22.3 and 26.8 min); 1 and 4 were cancelled at
  30.4 min.

  | Shard | Ran | Test time on 2 workers | Speed against Ha's (common tests) | Left |
  |---|---|---|---|---|
  | 1 | 108 of 150 | 22.2 min | 1.34× | hull-replay G3 and G4, invariants (21), keel-ways (7): about 12 min of Ha's test time |
  | 2 | 106 of 148 listed | 17.0 | 1.03× | none |
  | 3 | 148 of 154 listed | 24.9 | 1.01× | none |
  | 4 | 121 of 144 | 27.0 | 1.38× | trials T8 and T36, window W2 to W7 (9): about 4 min |

  - **The two cancelled shards drew slow runners.** On f1379b8's run all four did. Each shard's
    own tests ran 1.34 to 1.38 times Ha's, the same tests that ran at 1.01 to 1.03 times elsewhere.
  - **This sprint's tests in shards 1 and 4:** none in shard 1. In shard 4, E22 (about 110 s at
    Ha's speed) and G7's two short reads.
  - **The arithmetic:** the suite is about 94.5 test-minutes at Ha's speed, 23.6 a shard on two
    workers. At 1.35× that's 32 a shard, past the 30-minute cap for any split into four. Moving a
    file from shard 1 or 4 into shard 2 only moves where a slow runner overruns.
    - Moving `hull-replay` as well would put shard 2 at 27.7 min at Ha's speed.
    - Moving E22 into `laid-open` would save shard 4 only 0.9 min.
  - **What I did:** one pure rename, `home-plank-pencil.spec.ts` to `lines-clear-pencil.spec.ts`
    (S4 in pencil, its own commit). It moves its three serial tests, about 4.6 min, from shard 1
    into shard 2, the lightest.
  - **Estimate after it** (`--list --shard` on this head):

    | Shard | At Ha's speed | At 1.36× |
    |---|---|---|
    | 1 | 22.3 min | 30.8 min |
    | 2 | 23.5 min | 33.9 min |
    | 3 | 25.0 min | 31.6 min |
    | 4 | 23.8 min | 33.0 min |

    That is under 27 for every shard at normal speed, and over 30 for every shard on a slow runner.
  - **For the owner (`ci.yml` and `playwright.config.ts`, proposed for the retro):** five or six
    shards, or a 40-minute cap. Until then a cancelled shard is rerun once (STATE.md).

## T14 on 473e64f (shard 4: 11 pointer entries at 208 ms against 200 ms, job 155583179847)

T14 is unedited. Measured on this machine, one worker on one port, alternating builds of main
(b2649da) and 473e64f.

- **T14 itself, 5 runs each:**

  | | main | 473e64f |
  |---|---|---|
  | Longest pointer entry | 112, 96, 120, 104, 112 ms | 120, 96, 104, 104, 96 ms |
  | Long frames over 200 ms | 11, 12, 8, 11, 13 | 16, 16, 15, 16, 18 |
  | Longest long frame | 267 to 293 ms | 298 to 336 ms |

  The gated pointer entries don't move here. The frames during the drag are about 15% longer, and
  there are about 45% more over 200 ms. CI's eleven 208 ms entries are one input's group of events
  (pointerout, over, enter) waiting on one long frame, so the build makes that overrun likelier on
  CI's slower runner.
- **The framed `/`'s style recalc** (CDP RecalcStyleDuration, 40 viewport resizes of
  `/trials/frame` at 4x CPU, medians of 5 runs, twice each):
  - main 2,551 and 2,647 ms; 473e64f 3,539 and 3,600 ms, so recalc is +36%;
  - layout is +3%.
- **Stripped from 473e64f one at a time** (in the page, by DOM and CSSOM), recalc median:

  | Stripped | Recalc |
  |---|---|
  | Nothing | 3,539 to 3,600 ms |
  | The 12 inline seat rules (`.open-faces > style`) | 3,047 ms |
  | The `.sheet:has(> .open-faces > :target) > [data-plan] > .plan-view` rules (`.plan-view`, `.plan-view *`, `a > path`, `> .plan-plank`) | 3,056 ms |
  | Both of those | 2,536 ms, main's |
  | Every `:has(…:target)` rule | 2,634 to 2,726 ms |
  | The faces' DOM (12 articles) | 3,449 ms |
  | The style query (`@container style(--veiled: 0)`) | no gain, 3,658 ms |

- **The costs, for Forge:** two families of rules, about half each.
  - **The seat rules.** `:has([id="N"]:target) :is([href="#N"],[data-n="N"])` has no subject
    before the `:has()`, so any element can be its anchor.
  - **The veil's custom properties.** `.sheet:has(> .open-faces > :target) > [data-plan] >
    .plan-view *` and its siblings re-match `:has()` for every element of the drawing on each
    recalc, even closed.

## X7 narrowed on the close-out (decisions.md 21, for Lens)

- **What changed.** V1's X7 still holds the contract's words, "at most one number on the hull
  carries data-boxed, the one the face shows". It now reads them in two branches, and logs which
  one ran ("X7 branch") after every answer:
  - **Always:** at most one distinct number is boxed.
  - **Where a hull plank number reads the face's number:** exactly that number is boxed. This is
    the old strict read, kept.
  - **Where none does:** none is boxed.
- **Why.** The live fixture's run 31 takes its seat by `seatOf(merged, 31) ?? nextSeat`, which
  is ORDER[7], 3.0. Since the close-out's retro, 3.0 is also 119's seat (index 117).
  - So while live, nothing on the hull reads "119".
  - After a numberless or resting answer the face rests on 119, and there is no number to box.
  - The 22-seat order brings this round every 22 merges. Forge traced it, and it reproduces on
    main b2649da plus the close-out's retro.json alone.
- **Different from Atlas's wording.** The decision said "a non-pencil hull span". The read counts
  the pencil's number too. While live, the face is the pencil's (31), and its own number on the
  hull is the one boxed, as S2 holds. Excluding the pencil turned that correct box into a red on
  the sprint head.
- **What it still catches.** Lens's original bug, two numbers boxed after live, numberless, then
  live again, reds the "at most one" clause in either branch.
- **On the sprint head with the close-out's retro (21d1880):** V1 passes.
  - Live on 31 and again live on 31: 31 is lettered, and exactly 31 is boxed.
  - Numberless and resting: the face is 119, not lettered, and nothing is boxed.

## Reds named before the build

See the contract's section of the same name: 18 mutant reds, 13 of them edited on `probe/119`. The
other five are:
- E22, rewritten;
- E23, re-recorded from Forge's build;
- F7's main children, B2.9's sections and B1.1, which follow Forge's DOM and the door's place;
- S4 in pencil, to re-read on the build.
