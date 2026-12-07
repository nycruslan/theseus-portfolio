# Sprint 104: Quill's demo of "Every plank a sprint"

**Verdict: it holds for a visitor, with gaps.** On a laptop it delivers everything `ROADMAP.md`
promises, measured:
- the hull fills the band;
- every plank is lettered with its sprint in Full as in Off;
- the keel, caption, key and wash are true to the records;
- every contact link stays in the first window;
- the moment, when it plays, reads as the record ("81 out, 103 in"), not as decoration, so Ec's
  stop rule doesn't fire.

**The gaps are where the visitor isn't on a laptop, or isn't new:**
- **Phones don't get the picture.** At 390 × 664 the hull is 295 × 74 px with two numbers on it. At
  320 × 568 the first window holds only the hull's top 8 px and no number.
- **On a CPU-drawn WebGL the moment is skipped.** It was skipped at four of five windows in real
  time, and it played only where it's below the fold.
- **The returning visit can't be judged yet.** It's 11 hours after Ea, not the week the plan
  promises, and nothing on `/` tells a returning visitor what changed.

## How I read it

- **Production:** https://theseus-portfolio.vercel.app, read on 7 Dec, 07:38 to 07:45 UTC.
  - **It serves #184:** `/log/103` answers 200, `/`'s planks include `data-sprint="103"`,
    `[data-plan]` has `data-out="81"`, and the foot reads "102 sprints merged".
  - **The feed was live** (my own sprint: "In progress, 104. By Quill so far. drawing now"), so the
    pencil 104 holds seat 1.2 over 82.
- **The browser:** Playwright's Chromium headless shell, DPR 1, SwiftShader WebGL (no GPU). Motion
  was set through `localStorage["theseus:motion"]`, with a fresh context per read, so every Full
  read is a first visit.
- **The measurements** use the page's own boxes:
  - Contact links, the caption, key, keel and crew line come from `getBoundingClientRect`, with
    "shown" meaning `checkVisibility` with opacity and visibility.
  - The painted hull is the canvas alone, everything else hidden and transparent, counting pixels
    of alpha 0.5 or more (E6's method from `e2e/model.ts`).
  - The moment was read in real time with a recorder of `[data-model]`'s `data-state` and
    `data-moment`, and frame by frame on Playwright's clock in 16 ms ticks (E19's method).
- **The scripts** are in my scratchpad: `demo/read.mjs`, `moment.mjs`, `press.mjs`, `px.mjs` and
  `sheet.mjs`.
- **The screenshots** are in `.crew/screenshots/104/` (git-ignored), with each read's JSON beside
  its PNG:
  - `prod-<w>x<h>-<full|off>-<light|dark>.png`: production's first window, one per window, mode
    and scheme.
  - `prod-moment-1440-sheet.png` and `prod-moment-390-sheet.png`: the moment at 0, 208, 400, 608,
    800, 1,008, 1,200 and 1,300 ms on the clock.
  - `ea-1440x900-{full,off}-light.png` and `ea-390x664-off-light.png`: Ea's merge, rebuilt.

## The five-second read, per window (light; production)

**The hull's floors** are E6's: 820 × 200 at 1440 × 900, 610 × 150 at 1366 × 625, 530 × 125 at
1024 × 768 and 290 × 68 at 390 × 664. "Share" is the hull's painted pixels over the window's. The
roadmap's "today" was 3.6% at 1440 × 900 and 1.8% at 390 × 664.

### 1440 × 900

**In five seconds:**
- "Ruslan Shulga" at 150 px, then his role, lead, five notes and the key plan.
- Then a lofted hull across the lower third, lettered all over with two- and three-digit numbers,
  in three tones and a hatched copper plank.
- "The Theseus is this site." heads the band's left column.

The ship now reads as the band's subject, not as a strip. Whether the numbers read as sprints rests
on a 13 px caption.

| Promise | Measured (Full / Off) | Holds |
|---|---|---|
| The hull's painted size, 835 × 208 | 839 × 211, 9.46% of the window (2.6× the roadmap's 3.6%) / the 2D at scale | yes |
| Every plank lettered | 22 of 22 numbers shown, all in the window / 22 of 22 | yes |
| "Keel: his rules" | y 782 to 819.5, 13 px, weight 600 / y 754 to 791.5 | yes |
| The caption | "The Theseus is this site." (13 px, 600), then "… of 102 laid, the newest 21 are aboard.", at x 41, y 530 to 631 | yes: 102 equals the foot's count, and 21 is right while the pencil holds a seat |
| The key's rows | "Since 7 Dec · 2 of 2", "30 Nov to 6 Dec · 16 of 16", "Before 30 Nov · 3 of 84", "Drawing now · 104" in copper | yes: A sums to 21 and M to 102 |
| The swatches against the planks | Off: identical fills (251,250,247 / 217,224,220 / 188,194,191). Full: swatches 235 / 206 / 179 against plank faces sampled at 242 / 213 / 178 to 182 | yes, within about 7 levels of 255 |
| The wash by week | 2 at wash 0 (102, 103), 16 at wash 1, 3 at wash 3, the pencil hatched; the newest palest | yes |
| The contact links | y 841.9 to 868.2, the same as Ea's build | yes |
| Nothing scrolls sideways | scrollWidth 1440 | yes |
| The moment | real time: `lofting` → `still` at 2,046 ms and moment `waiting` → `done`, never `playing` (SwiftShader's stall skip). On the clock it plays (below) | as built; unseen without a GPU |

**Dark, one look** (`prod-1440x900-full-dark.png`, `-off-dark.png`):
- The hull is painted 884 × 235, its shadow counted in this scheme.
- All 22 numbers show.
- The wash turns over correctly (newest lightest: 148 / 88 / 34 in Off, equal to the swatches).
- The "Before 30 Nov" swatch (33,42,46) is almost the band's ground, so it reads as an empty box,
  the role the newest swatch plays in light.

### 1366 × 625

**In five seconds:** the name, role and lead, with the key plan carrying each note as a "Note"
line. Then the band, y 311 to 561, with the hull on its right two-thirds and the caption and key
at its left.

| Promise | Measured | Holds |
|---|---|---|
| The hull | 625 × 159, 8.0% of the window | yes |
| Planks lettered | 22 of 22 in Full and Off | yes |
| The keel | y 521.6 to 555.2, inside the band (its foot is at 561) | yes |
| The caption and key | y 324 to 519, all in the window, same words and counts | yes |
| The contact links | y 571.9 to 598.1 | yes, 27 px clear |
| The moment | real time: `still` at 1,943 ms, skipped | as at 1440 |

**What a visitor sees here:** eight numbers hang on leaders under the stern and keel (89, 96, 97,
100, 86, 90, 93 and 102) in a loose cluster, so the stern reads as a scatter of figures rather
than lettering.

### 1024 × 768

**In five seconds:** the name, role, lead and notes, and the key plan in the corner, with the band
from y 457 to 698.

| Promise | Measured | Holds |
|---|---|---|
| The hull | 546 × 132, 6.6% | yes |
| Planks lettered | 22 of 22 in Full and Off | yes |
| The keel | y 646 to 677 | yes |
| The caption and key | y 470 to 684 | yes |
| The contact links | y 725.3 to 751, wrapped under Case studies, Ask AI and Live Studio | yes |
| The moment | real time: `still` at 1,612 ms, skipped | as at 1440 |

**What a visitor sees here:** the cluster is denser still: ten numbers are led out under the hull
(89, 96, 97, 100, 86, 90, 93, 102, 98 and 94).

### 390 × 664

**In five seconds:**
- The name at 60 px, role, lead and five notes.
- "Rebuilt in public by his AI crew, a plank a sprint." in 13 px muted, then the contact links.
- At the window's foot, a small lofted hull with the pencil's "104" and "103" on a dotted lead.

| Promise | Measured | Holds |
|---|---|---|
| The hull | 295 × 74, 6.0% (3.3× the roadmap's 1.8%), y 552 to 626 | yes |
| Planks lettered | the newest merged (103) and the pencil (104), both in the window | as amended (sprint 101, decision 2): below 768 only the newest is lettered |
| The crew line above the links | y 413.3 to 431.3, 13 px, rgb(85,92,97) | yes |
| The contact links | y 440.3 to 484.3 (E5's 484) | yes |
| The caption, key and keel | not shown below 1024 | as planned |
| The moment | real time: `still` at 1,366 ms, skipped on this run. On the clock it plays (below) | as built |

**What a visitor sees here:** a ship with two numbers, which is not "every plank a sprint". The
phone visitor gets the idea from the crew line, not from the picture.

### 320 × 568

**In five seconds:** the name, role, place, lead and the flagship's note, then the crew line, then
the contact links in two rows. Under the motion control, the first window ends on the top edge of
the hull.

| Promise | Measured | Holds |
|---|---|---|
| The hull | only its top 160 × 8 px in the window: the band starts at y 553.2 | no ship in the first window |
| Planks lettered | 103 at y 636.5 and 104 at y 582.5 (Full), both below the fold | not in the first window |
| The crew line | y 359 to 377 | yes |
| The contact links | Email, LinkedIn and GitHub at y 430 to 474 (E5's 474) | yes |
| Nothing scrolls sideways | scrollWidth 320 | yes |
| The moment | real time: played (`playing` at 2,000 ms, `settled`/`done` at 3,176), wholly below the fold | unseen |

**Off, at every window** (`prod-*-off-light.png`): the same numbers, keel, caption, key and links
as Full, with plank fills equal to the swatches.
- One of my 12 cold production loads (`prod-1440x900-off-light.png`) painted the whole page in the
  fallback sans.
- A CDP read of the h1's platform font on six more cold loads found Sofia Sans Extra Condensed six
  times.

## The moment, once a visit in Full

The roadmap names 80 and 102, which were true at Ec's head. On production the newest merge is 103
in seat 2.1, replacing 81 (`data-moment-out="81"`, `data-moment-in="103"`), as sprint 103's
decision 6 says.

**On Playwright's clock** (`prod-moment-1440-sheet.png`, `prod-moment-390-sheet.png`):
- **Timing:** `playing` at landed + 1,216 ms and `done` with the settled frame 1,200 ms later, at
  both windows.
- **At 1440:**
  - 0 ms: seat 2.1 lettered "81" in its old wash.
  - 208 ms: 81 lifted in pencil. No other number is covered on these frames, so none is hidden.
  - 400 ms: drifting astern.
  - 608 ms: the seat open, its inside dark.
  - 800 ms: a pencil plank coming in from forward.
  - 1,008 ms: seated, washing.
  - 1,200 ms: "103" inked in wash 0.
- **At 390** the same order shows at a quarter of the size, ending on 103's dotted lead.

**My call on Ec's stop rule:** it reads as the record, not decoration. One plank, the right one,
leaves, and the right one comes in. The drift astern reads on the frames. At 390 × 664, at 400 ms,
the leaving "81" and the live pencil's "104" stand about 45 px apart on one line, both hatched.
That's two pencils for a moment, which is legible but busy.

**In real time** on this machine (SwiftShader), the loft stalled to `still` and the moment went
`waiting` → `done` unplayed at 1440 × 900, 1366 × 625, 1024 × 768 and 390 × 664. Iris saw it play
at 390 in sprint 103, so it's nondeterministic there. It played only at 320 × 568, below the fold.
Pixel built that skip on purpose, for stalling devices. The result is that a visitor without a
GPU, and every visitor on a slow first loft, never sees the milestone's moment. A real GPU is
unread.

**The press** (Full at rest, 1440 × 900, two cold loads): over 95's plank the cursor is `pointer`
and `data-pick` is "0.1", and a click opens `/log/95`. Nothing on `/` says a plank opens, and
nothing marks a hovered plank. A touch visitor has no cue at all.

## The returning visit: Ea against production

**The baseline:** Ea's merge, 05f0c98 (#181, merged 2026-12-06 20:57:45 UTC), rebuilt in a
scratch worktree (`pnpm install`, `pnpm build`), served by `next start` on port 3341 with no feed,
read at 1440 × 900 and 390 × 664, then stopped. Ea's PR frames were never kept in git. So the table
below is now the kept baseline, by seat.

**How far apart:** production serves 3f3296c (#184, merged 07:36:56 UTC on 7 Dec), 10 h 39 min of
merges after Ea and about 10 h 45 min to my read. That's Ea's merge plus two more (#182 and #184),
not the plan's "a few days". **The multi-day read the plan asked for isn't possible yet.**

| Seat | Ea (05f0c98) | Production (3f3296c, live) | Production's wash |
|---|---|---|---|
| 0.0 | 88 | 88 | 1 |
| 0.1 | 95 | 95 | 1 |
| 0.2 | 101 | 101 | 1 |
| 1.0 | 89 | 89 | 1 |
| 1.1 | 92 | 92 | 1 |
| 1.2 | 82 | **104 (pencil, live only; 82 under it)** | hatch |
| 1.3 | 99 | 99 | 1 |
| 2.0 | 96 | 96 | 1 |
| 2.1 | 81 | **103** | 0 |
| 2.2 | 85 | 85 | 3 |
| 3.0 | 97 | 97 | 1 |
| 3.1 | 83 | 83 | 3 |
| 3.2 | 91 | 91 | 1 |
| 3.3 | 87 | 87 | 1 |
| 4.0 | 100 | 100 | 1 |
| 4.1 | 84 | 84 | 3 |
| 4.2 | 94 | 94 | 1 |
| 5.0 | 86 | 86 | 1 |
| 5.1 | 90 | 90 | 1 |
| 5.2 | 98 | 98 | 1 |
| 6.0 | 93 | 93 | 1 |
| 6.1 | 80 | **102** | 0 |

**Renumbered:** two seats by merge, 6.1 (80 → 102) and 2.1 (81 → 103), plus seat 1.2 under the live
pencil (82 → 104 while the crew draws). That's 2 of 22, or 3 of 22 while the crew is live.

**Rewashed:**
- **On screen, all 22:** Ea had no wash (every plank `--card`, 251,250,247). Production has three
  tones and the hatch. That's the wash shipping in Eb, not the record moving.
- **By the rule:** read under Eb's rule, Ea's records (newest merge 101, week of 30 Nov) give
  wash 0 to the 16 planks of that week and wash 2 to 83 to 85. Every one of the 19 merged planks
  carried over has since aged one step (16 from 0 to 1, 3 from 2 to 3), because the newest merge's
  week moved to 7 Dec.

**The key's words changed in every row:**
- Ea: "Since 30 Nov · 15 of 15", "23 to 29 Nov · none merged", "16 to 22 Nov · 6 of 17".
- Production: "Since 7 Dec · 2 of 2", "30 Nov to 6 Dec · 16 of 16", "Before 30 Nov · 3 of 84",
  "Drawing now · 104".

**What a returning visitor would notice:**
- the tones (new since Ea);
- the key's dates;
- 103 if the moment plays.

They would notice 102 at the keel only if they remembered 80 there. Nothing on `/` says "since your
visit", and the design stores nothing. In the week of 30 Nov the crew merged 16 planks, so the
roadmap's "about half the ship renumbered each week" is plausible, but it is unmeasured.

**Follow-up (Quill):** rerun this read on or after 13 Dec 20:58 UTC, seven days after Ea, against
the table above, and against production at that time.

## The gaps, ranked by what a visitor would notice

1. **Phones don't get the picture (Iris to direct, Forge and Pixel to build).**
   - At 390 × 664 the ship is 295 × 74 px at the window's foot with two numbers, and the idea rests
     on a 13 px muted line.
   - At 320 × 568 the band starts at y 553, so the first window holds 8 px of hull and no number.
   - An executive opening a shared link on a phone reads "a plank a sprint" but never sees one.
   - This is the next milestone's strongest candidate: the picture on the phone's first window.
2. **Nothing tells a returning visitor what changed (Quill and Iris, for the next plan).**
   - The moment shows one swap, once a session, and only when the loft doesn't stall.
   - The renumbering is legible only to someone who remembers numbers.
   - The milestone's "a returning visitor sees about half the ship renumbered" is true of the
     records but not visible as change.
3. **The moment is seen by few (Pixel, with Iris on a real GPU).**
   - SwiftShader skipped it at four of five windows, and played it only below the fold at 320.
   - It plays at landed + 1.2 s, while the eye is on the name, and no word before or after names
     it.
   - Read it on a real GPU, Safari and Firefox (sprint 103's open items). Then decide whether a
     stalled loft should still show the swap's last frames rather than skip it.
4. **The press is undiscoverable (Iris for a mark or words; Pixel).** It works with a mouse: the
   hand cursor shows, and a click opens `/log/95`. But no hover mark and no word say a plank opens
   its sprint, and touch gets no cue.
5. **The stern's numbers read as a scatter (Iris and Pixel).**
   - Eight led-out numbers cluster under the stern and keel at 1366 × 625, and ten at 1024 × 768.
   - "100 86" still sits on one baseline at 1440.
   - Both are sprint 101's known debt (decision 12).
6. **The key's sharpest fact is its quietest (Quill and Iris, words).**
   - "Before 30 Nov · 3 of 84" is the ship of Theseus in one row, set like the others.
   - While the crew is live, "the newest 21 are aboard" sits beside 22 lettered numbers, and only
     the key's copper row explains why.
7. **The fallback face on a cold load (Forge, known).** 1 of 12 production loads painted the name in
   the fallback sans (`prod-1440x900-off-light.png`). It painted correctly on 6 of 6 in the CDP
   pass.
8. **The dark key's oldest swatch is the ground (Iris).** "Before 30 Nov" reads as an empty box in
   dark, the role the newest swatch has in light, so the swatches' meaning flips with the scheme.

## What I couldn't verify

- **No real GPU, phone, Safari or Firefox.** Every Full read is SwiftShader's, so the moment's feel
  in real time and the drift at speed are unread.
- **Not rerun by me:** CLS, LCP, axe and the script bytes on `/` (0 B outside the chunk). Ec's PR
  measured them (sprint 103's decisions 2 and 6).
- **The feed was live throughout,** so production's down state (82 on seat 1.2, "the newest 22")
  was read only on Ea's build.
- **The Full swatches against the planks** were sampled at ten hand-picked points (5 × 5 medians)
  in one screenshot, not with Eb's plank map.
